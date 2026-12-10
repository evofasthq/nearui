import type { JSX } from "@solidjs/web";

export type AppFooterProps = {
  children?: JSX.Element;
  actions?: JSX.Element;
  class?: string;
};

export function AppFooter(props: AppFooterProps) {
  return (
    <footer class={`flex min-w-0 shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-t border-border bg-surface px-3 py-2 text-sm text-muted sm:px-4 ${props.class ?? ""}`}>
      <div class="min-w-0 flex-auto [overflow-wrap:anywhere]">{props.children}</div>
      {props.actions != null && <div class="flex min-w-0 max-w-full flex-wrap items-center gap-2">{props.actions}</div>}
    </footer>
  );
}
