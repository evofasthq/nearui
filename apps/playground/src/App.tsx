import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { copyText, parseAnsi, type AnsiSegment } from "@nearui/core";
import schema from "@nearui/tokens/theme.schema.json";
import { Alert, Badge, Button, Card, Checkbox, Dialog, Progress, Radio, Select as DocsSelect, Slider, Switch, Tabs, TextField, Tooltip } from "@nearui/solid";

type Token = { name: string; category: string; type: string; light: string; dark: string | null };
type Mode = "light" | "dark";

const tokens = (schema as { tokens: Token[] }).tokens;
const categories = [...new Set(tokens.map((t) => t.category))];

const PRESETS: Record<string, { light: Partial<Record<string, string>>; dark: Partial<Record<string, string>> }> = {
  default: { light: {}, dark: {} },
  ocean: {
    light: { "--aui-primary": "#0b5fa5", "--aui-on-primary": "#ffffff", "--aui-focus": "rgba(11,95,165,0.8)", "--aui-surface": "#f4f9fd", "--aui-page": "#e8f1f9" },
    dark: { "--aui-primary": "#7fb8e8", "--aui-on-primary": "#10222f", "--aui-focus": "rgba(127,184,232,0.8)", "--aui-surface": "#16222e", "--aui-page": "#0d1620" },
  },
  forest: {
    light: { "--aui-primary": "#1e6b3a", "--aui-on-primary": "#ffffff", "--aui-focus": "rgba(30,107,58,0.8)", "--aui-surface": "#f5faf6", "--aui-page": "#e5f0e8" },
    dark: { "--aui-primary": "#8fd0a8", "--aui-on-primary": "#10231a", "--aui-focus": "rgba(143,208,168,0.8)", "--aui-surface": "#16261c", "--aui-page": "#0d1711" },
  },
  sand: {
    light: { "--aui-primary": "#8a5a00", "--aui-on-primary": "#ffffff", "--aui-focus": "rgba(160,100,0,0.8)", "--aui-surface": "#fffaf2", "--aui-page": "#f3e9d7" },
    dark: { "--aui-primary": "#e8c37f", "--aui-on-primary": "#2b1f08", "--aui-focus": "rgba(232,195,127,0.8)", "--aui-surface": "#2a2113", "--aui-page": "#1a1409" },
  },
};

type OverrideState = { light: Record<string, string>; dark: Record<string, string> };

function readState(): { mode: Mode; overrides: OverrideState; preset: string } {
  const params = new URLSearchParams(window.location.search);
  const mode: Mode = params.get("mode") === "dark" ? "dark" : "light";
  const overrides: OverrideState = { light: {}, dark: {} };
  for (const [k, v] of params.entries()) {
    if (!v) continue;
    if (k.startsWith("--") && k.endsWith(":D")) overrides.dark[k.slice(0, -2)] = v;
    else if (k.startsWith("--")) overrides.light[k] = v;
  }
  const preset = params.get("preset") ?? "default";
  return { mode, overrides, preset };
}

const initial = readState();
const [mode, setMode] = createSignal<Mode>(initial.mode);
const [overrides, setOverrides] = createSignal<OverrideState>(initial.overrides);
const [presetName, setPresetName] = createSignal(initial.preset);
const [dialogOpen, setDialogOpen] = createSignal(false);
const [copied, setCopied] = createSignal("");
const [previewText, setPreviewText] = createSignal("");
const [agree, setAgree] = createSignal(true);
const [notify, setNotify] = createSignal(true);
const [density, setDensity] = createSignal("comfortable");
const [radiusPx, setRadiusPx] = createSignal(7);

const effective = (t: Token) =>
  overrides()[mode()][t.name] ?? (mode() === "dark" && t.dark != null ? t.dark : t.light);

const changedCount = createMemo(() => Object.keys(overrides().light).length + Object.keys(overrides().dark).length);

function paintState(currentMode: Mode, state: OverrideState, preset: string) {
  const root = document.documentElement;
  for (const t of tokens) root.style.removeProperty(t.name);
  for (const [k, v] of Object.entries(state[currentMode])) root.style.setProperty(k, v);
  root.classList.toggle("dark", currentMode === "dark");

  const params = new URLSearchParams();
  if (currentMode === "dark") params.set("mode", "dark");
  if (preset !== "default") params.set("preset", preset);
  for (const [k, v] of Object.entries(state.light)) params.set(k, v);
  for (const [k, v] of Object.entries(state.dark)) params.set(`${k}:D`, v);
  const qs = params.toString();
  history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
}

function applyMode(next: Mode) {
  setMode(next);
}

function cleanPreset(map: Partial<Record<string, string>> | undefined): Record<string, string> {
  return Object.fromEntries(Object.entries(map ?? {}).filter(([, v]) => v !== undefined)) as Record<string, string>;
}

function applyPreset(name: string) {
  setPresetName(name);
  const preset = PRESETS[name];
  setOverrides({ light: cleanPreset(preset?.light), dark: cleanPreset(preset?.dark) });
}

function reset() {
  setPresetName("default");
  setOverrides({ light: {}, dark: {} });
}

function setToken(name: string, value: string) {
  const t = tokens.find((x) => x.name === name);
  if (!t) return;
  const current = mode();
  const base = current === "dark" && t.dark != null ? t.dark : t.light;
  const nextBucket = { ...overrides()[current] };
  if (value === base) delete nextBucket[name];
  else nextBucket[name] = value;
  setOverrides({ ...overrides(), [current]: nextBucket });
}

function exportTemplate(): string {
  const grouped = new Map<string, Token[]>();
  for (const t of tokens) {
    const list = grouped.get(t.category) ?? [];
    list.push(t);
    grouped.set(t.category, list);
  }
  const lines: string[] = [
    "/*",
    " * nearui theme template (@nearui/tokens/template.css).",
    " * Exported from the nearui playground. Values here win by cascade order",
    " * when imported after tokens.css. Font tokens have no fallback: set",
    " * --aui-font and --aui-font-mono to fonts your app provides.",
    " */",
    "",
    ":root {",
    "  color-scheme: light;",
  ];
  const o = overrides();
  for (const [cat, list] of grouped) {
    lines.push("", `  /* ${cat} */`);
    for (const t of list) lines.push(`  ${t.name}: ${o.light[t.name] ?? t.light};`);
  }
  lines.push("}", "", ".dark,", '[data-theme="dark"] {', "  color-scheme: dark;");
  for (const [cat, list] of grouped) {
    const darkOnes = list.filter((t) => t.dark != null);
    if (!darkOnes.length) continue;
    lines.push("", `  /* ${cat} */`);
    for (const t of darkOnes) lines.push(`  ${t.name}: ${o.dark[t.name] ?? t.dark ?? t.light};`);
  }
  lines.push("}", "");
  return lines.join("\n");
}


function exportJson(): string {
  const o = overrides();
  const values: Record<string, { light: string; dark: string | null }> = {};
  for (const t of tokens) {
    values[t.name] = {
      light: o.light[t.name] ?? t.light,
      dark: t.dark == null ? null : (o.dark[t.name] ?? t.dark),
    };
  }
  return JSON.stringify({ tokens: values }, null, 2);
}

async function copyExport(kind: "css" | "json") {
  const text = kind === "css" ? exportTemplate() : exportJson();
  const ok = await copyText(text);
  setCopied(ok ? (kind === "css" ? "Copied template.css" : "Copied theme.json") : "Copy failed");
  window.setTimeout(() => setCopied(""), 2000);
}

const ansiSample = "npm run build\n\x1b[32m✓ built\x1b[0m in 1.4s\n\x1b[2mdist/assets/index.js\x1b[0m";
const segments = (): AnsiSegment[] => parseAnsi(ansiSample, { theme: mode() });

function hexOf(value: string): string {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value;
  const m = value.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const parts = m[1].split(",").map((s) => s.trim());
    const rgb = parts.slice(0, 3).map((n) => Math.max(0, Math.min(255, Math.round(parseFloat(n)))));
    return `#${rgb.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  }
  return "#000000";
}

export default function App() {
  createEffect(
    () => [mode(), overrides(), presetName()] as const,
    ([currentMode, map, preset]) => paintState(currentMode, map, preset),
  );

  return (
    <div class="mx-auto flex min-h-dvh w-full max-w-7xl flex-col gap-4 p-4 lg:flex-row">
      <aside
        id="playground-editor"
        tabindex={-1}
        class="flex w-full shrink-0 scroll-mt-4 flex-col gap-4 outline-none lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:w-80 lg:overflow-y-auto"
      >
        <a
          href="#playground-preview"
          class="ds-ring flex min-h-11 items-center justify-center rounded-md border border-control-border bg-surface px-3 text-sm font-medium text-ink shadow-card transition-colors duration-[var(--aui-duration-instant)] hover:bg-subtle lg:hidden"
        >
          Skip to preview
        </a>

        <header>
          <h1 class="text-xl font-medium text-ink">nearui playground</h1>
          <p class="mt-1 text-sm text-muted">
            Edit tokens from <code class="font-mono">@nearui/tokens/theme.schema.json</code>. Overrides
            are stored in the URL; export produces a <code class="font-mono">template.css</code> you can
            copy into your app.
          </p>
        </header>

        <div class="flex flex-wrap items-center gap-2">
          <Button variant={mode() === "light" ? "primary" : "secondary"} size="sm" onClick={() => applyMode("light")}>Light</Button>
          <Button variant={mode() === "dark" ? "primary" : "secondary"} size="sm" onClick={() => applyMode("dark")}>Dark</Button>
          <DocsSelect label="Preset" value={presetName()} onChange={(e: Event) => { const v = (e.currentTarget as HTMLSelectElement).value; applyPreset(v); }}>
            <option value="default">Default nearui</option>
            <option value="ocean">Ocean</option>
            <option value="forest">Forest</option>
            <option value="sand">Sand</option>
          </DocsSelect>
          <Button variant="ghost" size="sm" onClick={reset}>Reset</Button>
          <span class="text-sm text-muted">{changedCount()} override{changedCount() === 1 ? "" : "s"}</span>
        </div>

        <div class="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => copyExport("css")}>Copy template.css</Button>
          <Button variant="secondary" size="sm" onClick={() => copyExport("json")}>Copy theme.json</Button>
          <Show when={copied()}><span class="self-center text-sm text-muted">{copied()}</span></Show>
        </div>

        <For each={categories}>
          {(cat) => (
            <section>
              <h2 class="mb-2 text-sm font-medium text-ink capitalize">{cat}</h2>
              <div class="grid gap-2">
                <For each={tokens.filter((t) => t.category === cat)}>
                  {(t) => <TokenRow token={t} value={effective(t)} onChange={(v: string) => setToken(t.name, v)} />}
                </For>
              </div>
            </section>
          )}
        </For>
      </aside>

      <main id="playground-preview" tabindex={-1} class="min-w-0 flex-1 scroll-mt-4 outline-none">
        <a
          href="#playground-editor"
          class="ds-ring mb-4 flex min-h-11 items-center justify-center rounded-md border border-control-border bg-surface px-3 text-sm font-medium text-ink shadow-card transition-colors duration-[var(--aui-duration-instant)] hover:bg-subtle lg:hidden"
        >
          Back to token editor
        </a>

        <div class="grid gap-4">
          <Card title="Preview" description="Live tokens applied to nearui components from @nearui/solid.">
            <div class="grid gap-4">
              <TextField
                label="Project name"
                hint="Shown in the header and exports."
                value={previewText()}
                onInput={(e: Event) => { const v = (e.currentTarget as HTMLInputElement).value; setPreviewText(v); }}
              />
              <div class="flex flex-wrap gap-2">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
                <Button loading>Saving</Button>
              </div>
              <div class="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => setDialogOpen(true)}>Open dialog</Button>
                <Tooltip label="Focus or hover to see this tooltip">
                  <Button variant="ghost" size="sm">Hover me</Button>
                </Tooltip>
              </div>
              <DocsSelect label="Framework" hint="Native select from the docs UI kit.">
                <option>Solid</option>
                <option>React</option>
                <option>Vue</option>
                <option>Svelte</option>
              </DocsSelect>
              <Tabs label="Preview tabs" items={[
                { id: "a", label: "Overview", content: <p class="py-3 text-base text-ink">Tab content uses the same tokens.</p> },
                { id: "b", label: "Tokens", content: <p class="py-3 text-base text-ink">Radius, shadow, and spacing follow the editor.</p> },
              ]} />
              <pre class="overflow-x-auto rounded-md border border-border bg-subtle p-3 font-mono text-sm text-ink" aria-label="Terminal output">
                <For each={segments()}>
                  {(s) => <span style={{ color: s.fg, background: s.bg, "font-weight": s.bold ? "600" : undefined }}>{s.text}</span>}
                </For>
              </pre>
              <p class="text-sm text-muted">Muted text · <span class="text-danger">Danger text</span> · <span class="text-success">Success</span> · <span class="text-info">Info</span></p>
              <div class="flex flex-wrap items-center gap-2">
                <Badge>Neutral</Badge>
                <Badge tone="info" dot>Info</Badge>
                <Badge tone="success">Success</Badge>
                <Badge tone="warning">Warning</Badge>
                <Badge tone="danger">Danger</Badge>
              </div>
              <Alert tone="info" title="Token changes apply instantly" onDismiss={() => undefined}>
                Edit radius, shadow, or spacing on the left and this alert follows.
              </Alert>
              <div class="grid gap-3 sm:grid-cols-2">
                <Checkbox label="Include dark overrides" description="Exports both :root and .dark." checked={agree()} onChange={(e: Event) => setAgree((e.currentTarget as HTMLInputElement).checked)} />
                <Switch label="Sync to URL" description="State lives in the query string." checked={notify()} onChange={(e: Event) => setNotify((e.currentTarget as HTMLInputElement).checked)} />
              </div>
              <fieldset class="grid gap-2">
                <legend class="text-base font-medium text-ink">Density</legend>
                <div class="flex flex-wrap gap-4">
                  <Radio name="pg-density" label="Compact" checked={density() === "compact"} onChange={() => setDensity("compact")} />
                  <Radio name="pg-density" label="Comfortable" checked={density() === "comfortable"} onChange={() => setDensity("comfortable")} />
                </div>
              </fieldset>
              <Slider label="Radius preview" min={0} max={24} value={radiusPx()} format={(v: number) => `${v}px`} onChange={(v: number) => setRadiusPx(v)} hint="Drag to feel the token scale." />
              <Progress label="Export readiness" value={72} hint="72% of tokens at their schema defaults." />
            </div>
          </Card>

          <Card title="Export preview" description="template.css generated from the current overrides.">
            <pre class="max-h-80 overflow-auto whitespace-pre-wrap rounded-md border border-border bg-subtle p-3 font-mono text-xs leading-5 text-ink">{exportTemplate()}</pre>
            <a class="mt-3 inline-block text-sm text-info underline" href={import.meta.env.DEV ? "http://localhost:5173/" : "https://nearui.evofast.net/"} target="_blank" rel="noreferrer">Open the docs site</a>
          </Card>
        </div>
      </main>

      <Dialog
        open={dialogOpen()}
        onClose={() => setDialogOpen(false)}
        title="Playground dialog"
        description="Backdrop, panel, and radius follow the edited tokens."
        footer={
          <div class="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => setDialogOpen(false)}>Done</Button>
          </div>
        }
      >
        <p class="text-base text-muted">This dialog is the nearui Dialog component, not a local overlay.</p>
      </Dialog>
    </div>
  );
}

function TokenRow(props: { token: Token; value: string; onChange: (v: string) => void }) {
  const t = props.token;
  const id = `tok-${t.name}`;
  const commit = (e: Event) => {
    const v = (e.currentTarget as HTMLInputElement).value;
    props.onChange(v);
  };
  return (
    <div class="token-row">
      <TextField
        id={id}
        label={t.name}
        hint={props.value}
        value={props.value}
        spellcheck={false}
        aria-label={`${t.name} value`}
        onInput={commit}
        onChange={commit}
      />
      <Show when={t.type === "color"}>
        <input
          aria-label={`${t.name} swatch`}
          type="color"
          class="token-swatch"
          value={hexOf(props.value)}
          onInput={commit}
          onChange={commit}
        />
      </Show>
    </div>
  );
}

