import { For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ChevronRight, Sparkles } from "@lucide/solid";
import { Page, Section } from "../components/docs/Doc";
import {
  colorGroups,
  durations,
  focusRules,
  layers,
  radii,
  shadows,
  spacingSteps,
  typeScale,
} from "../design/tokens";
import { primitiveNav, type PrimitiveId } from "./Primitives";

const principles = [
  {
    title: "Tokens name the job",
    body: "A component reads --aui-ink, never a hex value. Swapping the theme is a token change, not a component change.",
  },
  {
    title: "One value per intent",
    body: "Three radii, two shadows, five durations. If a fourth is needed, the design is wrong, not the scale.",
  },
  {
    title: "Motion stays under a quarter second",
    body: "Anything a person waits for is 220ms or less. Exits run faster than entrances.",
  },
  {
    title: "Keyboard first",
    body: "One focus ring, visible only for :focus-visible. Text fields get none — typing shows where you are.",
  },
];

const palette = colorGroups.find((group) => group.title === "Palette")?.tokens.slice(0, 6) ?? [];

const primitiveIndex = new Map(primitiveNav.flatMap((group) => group.items).map((item) => [item.id, item]));
const featured = (ids: PrimitiveId[]) =>
  ids.flatMap((id) => {
    const item = primitiveIndex.get(id);
    return item ? [item] : [];
  });
const featuredLeft = featured(["button", "text-area", "combobox", "switch", "tag-input"]);
const featuredRight = featured(["text-field", "select", "checkbox", "segmented-control", "input-otp"]);

function TokenCard(props: { href: string; label: string; count: number; children: JSX.Element }) {
  return (
    <a
      href={props.href}
      class="ds-ring group block overflow-hidden rounded-lg border border-border bg-surface transition-colors duration-(--aui-duration-instant) hover:bg-subtle"
    >
      <span class="flex h-24 items-center justify-center px-4" aria-hidden="true">
        {props.children}
      </span>
      <span class="flex items-center justify-between border-t border-border px-3 py-2.5">
        <span class="text-base text-ink">{props.label}</span>
        <span class="font-mono text-sm text-muted">{props.count}</span>
      </span>
    </a>
  );
}

function PrimitiveRow(props: { id: string; label: string }) {
  return (
    <li>
      <a
        href={`/docs/components/${props.id}`}
        class="ds-ring group flex items-center justify-between gap-3 px-4 py-3 text-base text-ink transition-colors duration-(--aui-duration-instant) hover:bg-subtle"
      >
        <span>{props.label}</span>
        <ChevronRight
          size={16}
          aria-hidden="true"
          class="shrink-0 text-muted transition-transform duration-(--aui-duration-instant) group-hover:translate-x-0.5"
        />
      </a>
    </li>
  );
}

export default function Overview() {
  return (
    <Page
      title="Design System"
      lede="The tokens and primitives behind every nearui component."
    >
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <TokenCard
          href="/docs/design/colors"
          label="Colors"
          count={colorGroups.reduce((total, group) => total + group.tokens.length, 0)}
        >
          <span class="flex items-center gap-2">
            <For each={palette}>
              {(token) => (
                <span
                  class="size-6 rounded-full border border-border"
                  style={{ background: `var(${token.token})` }}
                />
              )}
            </For>
          </span>
        </TokenCard>

        <TokenCard href="/docs/design/typography" label="Typography" count={typeScale.length}>
          <span class="flex items-end gap-3">
            <span class="text-2xl leading-none font-semibold text-ink">Aa</span>
            <span class="text-sm leading-none text-muted">Aa</span>
          </span>
        </TokenCard>

        <TokenCard href="/docs/design/radius" label="Radius" count={radii.length}>
          <span class="space-y-1.5">
            <For each={radii}>
              {(radius) => (
                <span
                  class="block h-3.5 w-20 border border-border-strong"
                  style={{ "border-radius": `var(${radius.token})` }}
                />
              )}
            </For>
          </span>
        </TokenCard>

        <TokenCard href="/docs/design/shadows" label="Shadows" count={shadows.length}>
          <span class="flex items-center gap-3 rounded-md bg-subtle px-4 py-3">
            <For each={shadows}>
              {(shadow) => (
                <span
                  class="block h-8 w-12 rounded-md bg-overlay"
                  style={{ "box-shadow": `var(${shadow.token})` }}
                />
              )}
            </For>
          </span>
        </TokenCard>

        <TokenCard href="/docs/design/spacing" label="Spacing" count={spacingSteps.length}>
          <span class="flex h-8 items-end gap-1.5">
            <For each={spacingSteps}>
              {(step) => <span class="h-full bg-ink" style={{ width: step.value }} />}
            </For>
          </span>
        </TokenCard>

        <TokenCard href="/docs/design/motion" label="Motion" count={durations.length}>
          <svg viewBox="0 0 64 36" class="h-9 w-20 text-ink" fill="none" aria-hidden="true">
            <path
              d="M4 32 C 18 32, 24 4, 60 4"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </TokenCard>

        <TokenCard href="/docs/design/focus" label="Focus" count={focusRules.length}>
          <span
            class="flex h-8 w-24 items-center rounded-md border border-border-strong bg-surface px-2"
            style={{ outline: "2px solid var(--aui-focus)", "outline-offset": "2px" }}
          >
            <span class="h-1.5 w-10 rounded-full bg-muted" />
          </span>
        </TokenCard>

        <TokenCard href="/docs/design/layers" label="Layers" count={layers.length}>
          <span class="w-24 space-y-1.5">
            <For each={layers.slice(0, 3)}>
              {(layer, index) => (
                <span
                  class="block h-3.5 rounded-sm border border-border"
                  style={{
                    background: `color-mix(in srgb, var(--aui-ink) ${18 - index() * 6}%, transparent)`,
                  }}
                />
              )}
            </For>
          </span>
        </TokenCard>
      </div>

      <Section title="Make it yours">
        <a
          href="/docs/design/colors"
          class="ds-ring group flex items-center gap-3 rounded-lg px-4 py-4 text-white transition-opacity duration-(--aui-duration-instant) hover:opacity-90"
          style={{
            background:
              "linear-gradient(120deg, color-mix(in srgb, var(--aui-pink) 78%, #000), color-mix(in srgb, var(--aui-purple) 78%, #000))",
          }}
        >
          <Sparkles size={18} aria-hidden="true" class="shrink-0" />
          <span class="min-w-0 flex-1">
            <span class="flex flex-wrap items-center gap-2">
              <span class="text-md font-medium">Match your brand in one file</span>
              <span class="rounded-full bg-black/25 px-2 py-0.5 font-mono text-xs">
                design/tokens.css
              </span>
            </span>
            <span class="mt-1 block text-sm text-white">
              Edit the <code class="font-mono">--aui-*</code> values — colors, font and radius
              follow your brand, in light and dark alike.
            </span>
          </span>
          <ChevronRight
            size={18}
            aria-hidden="true"
            class="shrink-0 transition-transform duration-(--aui-duration-instant) group-hover:translate-x-0.5"
          />
        </a>
      </Section>

      <Section title="Primitives">
        <div class="grid overflow-hidden rounded-lg border border-border bg-surface sm:grid-cols-2">
          <ul class="divide-y divide-border">
            <For each={featuredLeft}>
              {(item) => <PrimitiveRow id={item.id} label={item.label} />}
            </For>
          </ul>
          <ul class="divide-y divide-border border-t border-border sm:border-t-0 sm:border-l">
            <For each={featuredRight}>
              {(item) => <PrimitiveRow id={item.id} label={item.label} />}
            </For>
          </ul>
        </div>
      </Section>

      <Section title="Wiring" note="Three layers, one direction.">
        <div class="space-y-2 rounded-lg border border-border bg-surface p-4 font-mono text-sm">
          <div class="text-ink">src/design/tokens.css → --aui-* custom properties</div>
          <div class="pl-4 text-muted">↓ consumed by</div>
          <div class="text-ink">src/styles/app.css → @theme: bg-surface, text-muted, shadow-card…</div>
          <div class="pl-4 text-muted">↓ consumed by</div>
          <div class="text-ink">components → utilities and var(--aui-*) only</div>
        </div>
        <p class="text-sm text-muted">
          Theme switches on <code class="font-mono">.dark</code> at the root; every token flips
          there, so no component knows light from dark.
        </p>
      </Section>

      <Section title="Principles">
        <div class="grid gap-3 sm:grid-cols-2">
          <For each={principles}>
            {(item) => (
              <div class="rounded-lg border border-border bg-surface p-4">
                <div class="text-base font-medium text-ink">{item.title}</div>
                <p class="mt-1 text-sm text-muted">{item.body}</p>
              </div>
            )}
          </For>
        </div>
      </Section>
    </Page>
  );
}
