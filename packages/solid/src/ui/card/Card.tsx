import type { JSX } from "@solidjs/web";

export type CardProps = {
  title?: string;
  description?: string;
  action?: JSX.Element;
  footer?: JSX.Element;
  children: JSX.Element;
  class?: string;
  headerClass?: string;
  contentClass?: string;
  footerClass?: string;
};

export function Card(props: CardProps) {
  return (
    <section class={`rounded-lg border border-border bg-surface shadow-card ${props.class ?? ""}`}>
      {(props.title || props.description || props.action) && (
        <header class={`flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-border px-4 py-3 ${props.headerClass ?? ""}`}>
          <div class="min-w-0">
            {props.title && <h3 class="text-base font-medium text-ink [overflow-wrap:anywhere]">{props.title}</h3>}
            {props.description && <p class="mt-0.5 text-sm text-muted [overflow-wrap:anywhere]">{props.description}</p>}
          </div>
          {props.action && <div class="flex min-w-0 max-w-full flex-wrap items-start gap-2">{props.action}</div>}
        </header>
      )}
      <div class={`p-4 ${props.contentClass ?? ""}`}>{props.children}</div>
      {props.footer && <footer class={`border-t border-border px-4 py-3 ${props.footerClass ?? ""}`}>{props.footer}</footer>}
    </section>
  );
}
