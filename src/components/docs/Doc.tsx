import { createContext, createSignal, createUniqueId, Show, useContext } from "solid-js";
import type { JSX } from "solid-js";
import { ComponentReference } from "./ComponentReference";
import type { ComponentDoc } from "../../pages/primitives/componentDocs";

const PreviewCodeContext = createContext<() => string | undefined>(() => undefined);
const PreviewDocContext = createContext<() => ComponentDoc | undefined>(() => undefined);

export function PreviewCodeProvider(props: { code?: string; doc?: ComponentDoc; children: JSX.Element }) {
  return (
    <PreviewCodeContext.Provider value={() => props.code}>
      <PreviewDocContext.Provider value={() => props.doc}>{props.children}</PreviewDocContext.Provider>
    </PreviewCodeContext.Provider>
  );
}

export function usePreviewCode() {
  return useContext(PreviewCodeContext);
}

function CodeBlock(props: { code: string }) {
  const [copied, setCopied] = createSignal(false);

  return (
    <div class="overflow-hidden rounded-lg border border-border bg-surface">
      <div class="flex items-center justify-between gap-4 border-b border-border px-3 py-2">
        <span class="font-mono text-xs text-muted">tsx</span>
        <button
          type="button"
          class="ds-ring cursor-pointer rounded-sm px-2 py-1 text-sm text-muted transition-colors duration-[var(--aui-duration-instant)] hover:bg-subtle hover:text-ink"
          onClick={async () => {
            await navigator.clipboard.writeText(props.code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1400);
          }}
        >
          {copied() ? "Copied" : "Copy"}
        </button>
      </div>
      <pre class="overflow-x-auto px-4 py-3 font-mono text-sm leading-6 text-ink">
        <code>{props.code}</code>
      </pre>
    </div>
  );
}

export function Page(props: { title: string; lede: string; children: JSX.Element }) {
  const code = usePreviewCode();
  const doc = useContext(PreviewDocContext);
  const base = createUniqueId();
  const [view, setView] = createSignal<"preview" | "code">("preview");
  const previewTab = `${base}-preview`;
  const codeTab = `${base}-code`;
  const previewPanel = `${base}-preview-panel`;
  const codePanel = `${base}-code-panel`;

  return (
    <article id="page-top" class="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <header class={code() ? "mb-4 border-b border-border pb-4" : "mb-10 border-b border-border pb-6"}>
        <h1 class="text-2xl font-semibold tracking-tight text-ink">{props.title}</h1>
        <p class="mt-2 text-md text-muted">{props.lede}</p>
      </header>

      <Show when={code()}>
        <div
          role="tablist"
          aria-label={`${props.title} view`}
          class="mb-8 flex items-center gap-1 border-b border-border"
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            const next = view() === "preview" ? "code" : "preview";
            setView(next);
            document.getElementById(next === "preview" ? previewTab : codeTab)?.focus();
          }}
        >
          <button
            id={previewTab}
            type="button"
            role="tab"
            aria-selected={view() === "preview"}
            aria-controls={previewPanel}
            tabindex={view() === "preview" ? 0 : -1}
            class={`ds-ring -mb-px cursor-pointer border-b-2 px-3 py-2 text-base transition-colors duration-[var(--aui-duration-instant)] ${
              view() === "preview" ? "border-primary text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
            onClick={() => setView("preview")}
          >
            Preview
          </button>
          <button
            id={codeTab}
            type="button"
            role="tab"
            aria-selected={view() === "code"}
            aria-controls={codePanel}
            tabindex={view() === "code" ? 0 : -1}
            class={`ds-ring -mb-px cursor-pointer border-b-2 px-3 py-2 text-base transition-colors duration-[var(--aui-duration-instant)] ${
              view() === "code" ? "border-primary text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
            onClick={() => setView("code")}
          >
            Code
          </button>
        </div>
      </Show>

      <div
        role={code() ? "tabpanel" : undefined}
        id={code() ? previewPanel : undefined}
        aria-labelledby={code() ? previewTab : undefined}
        hidden={code() ? view() === "code" : undefined}
        class="space-y-12"
      >
        {props.children}
      </div>

      <Show when={code()}>
        <div
          role="tabpanel"
          id={codePanel}
          aria-labelledby={codeTab}
          hidden={view() === "preview"}
        >
          <CodeBlock code={code()!} />
        </div>
      </Show>
      <Show when={doc()}>{(reference) => <ComponentReference doc={reference()} />}</Show>
    </article>
  );
}

export function Section(props: { title: string; note?: string; children: JSX.Element }) {
  return (
    <section class="space-y-4">
      <div class="space-y-1">
        <h2 class="text-md font-medium text-ink">{props.title}</h2>
        <Show when={props.note}>
          <p class="text-sm text-muted">{props.note}</p>
        </Show>
      </div>
      {props.children}
    </section>
  );
}

/** Token name that copies itself — the fastest way to use the system. */
export function TokenName(props: { token: string }) {
  const [copied, setCopied] = createSignal(false);

  return (
    <button
      type="button"
      class="ds-ring rounded-sm px-1 py-0.5 font-mono text-xs text-muted transition-colors duration-(--aui-duration-instant) hover:bg-subtle hover:text-ink"
      onClick={async () => {
        await navigator.clipboard.writeText(`var(${props.token})`);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
    >
      {copied() ? "copied" : props.token}
    </button>
  );
}

export function SpecRow(props: { label: string; value: string; note?: string }) {
  return (
    <div class="grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-4 border-b border-border py-3 last:border-b-0">
      <span class="text-base text-ink">{props.label}</span>
      <div class="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 break-words">
        <span class="font-mono text-sm text-muted">{props.value}</span>
        <Show when={props.note}>
          <span class="text-sm text-muted">{props.note}</span>
        </Show>
      </div>
    </div>
  );
}
