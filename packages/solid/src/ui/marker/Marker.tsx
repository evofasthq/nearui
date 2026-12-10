import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type MarkerProps = {
  /** Accessible name, e.g. "Source 2: Design tokens". */
  label: string;
  href?: string;
  index?: string | number;
  children?: JSX.Element;
  class?: string;
  /** Additional class for the mark itself, plain or linked. */
  badgeClass?: string;
};

export function Marker(props: MarkerProps) {
  const content = () => props.children ?? props.index ?? "•";
  const base =
    "ds-ring inline-flex h-4 min-w-4 items-center justify-center rounded-sm border border-border bg-subtle px-1 align-baseline text-xs font-medium leading-none text-muted no-underline transition-colors duration-[var(--aui-duration-instant)]";

  return (
    <sup class={`relative -top-0.5 ml-0.5 ${props.class ?? ""}`}>
      <Show
        when={props.href}
        fallback={
          <span class={`${base} ${props.badgeClass ?? ""}`}>
            <span aria-hidden="true">{content()}</span>
            <span class="sr-only"> {props.label}</span>
          </span>
        }
      >
        <a
          href={props.href}
          aria-label={props.label}
          title={props.label}
          class={`${base} cursor-pointer select-none hover:border-border-strong hover:text-ink active:opacity-70 ${props.badgeClass ?? ""}`}
        >
          {content()}
        </a>
      </Show>
    </sup>
  );
}