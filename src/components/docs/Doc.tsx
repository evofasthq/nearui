import { createSignal, Show } from "solid-js";
import type { JSX } from "solid-js";

export function Page(props: { title: string; lede: string; children: JSX.Element }) {
  return (
    <article class="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <header class="mb-10 border-b border-border pb-6">
        <h1 class="text-2xl font-semibold tracking-tight text-ink">{props.title}</h1>
        <p class="mt-2 text-md text-muted">{props.lede}</p>
      </header>
      <div class="space-y-12">{props.children}</div>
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
    <div class="grid grid-cols-[7rem_1fr] items-baseline gap-4 border-b border-border py-3 last:border-b-0">
      <span class="text-base text-ink">{props.label}</span>
      <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span class="font-mono text-sm text-muted">{props.value}</span>
        <Show when={props.note}>
          <span class="text-sm text-muted">{props.note}</span>
        </Show>
      </div>
    </div>
  );
}