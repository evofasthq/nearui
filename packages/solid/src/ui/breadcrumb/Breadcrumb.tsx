import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type Crumb = { label: string; href?: string };

export type BreadcrumbProps = {
  items: Crumb[];
  label?: string;
  class?: string;
  /** Extra classes for the ordered list. */
  listClass?: string;
  /** Extra classes for each list item. */
  itemClass?: string;
  /** Extra classes for each linked crumb. */
  linkClass?: string;
  /** Extra classes for the crumb marked aria-current. */
  currentClass?: string;
  /** Extra classes for the separator glyph. */
  separatorClass?: string;
};

export function Breadcrumb(props: BreadcrumbProps) {
  return (
    <nav aria-label={props.label ?? "Breadcrumb"} class={`min-w-0 ${props.class ?? ""}`}>
      <ol class={`flex flex-wrap items-center gap-1.5 text-sm [overflow-wrap:anywhere] ${props.listClass ?? ""}`}>
        <For each={props.items} keyed={(item) => `${item.href ?? ""}\u0000${item.label}`}>
          {(item, index) => {
            const last = () => index() === props.items.length - 1;
            return (
              <li class={`inline-flex max-w-full min-w-0 items-center gap-1.5 ${props.itemClass ?? ""}`}>
                <Show
                  when={!last() && item().href}
                  fallback={
                    <span
                      aria-current={last() ? "page" : undefined}
                      class={`min-w-0 [overflow-wrap:anywhere] ${last() ? "text-ink" : "text-muted"} ${last() ? (props.currentClass ?? "") : ""}`}
                    >
                      {item().label}
                    </span>
                  }
                >
                  <a href={item().href} class={`ds-ring inline-flex min-w-0 items-center rounded-sm pointer-coarse:min-h-11 text-muted [overflow-wrap:anywhere] underline-offset-2 transition-[color,opacity] duration-[var(--aui-duration-instant)] hover:text-ink hover:underline active:opacity-70 ${props.linkClass ?? ""}`}>
                    {item().label}
                  </a>
                </Show>
                <Show when={!last()}>
                  <span aria-hidden="true" class={`text-placeholder ${props.separatorClass ?? ""}`}>/</span>
                </Show>
              </li>
            );
          }}
        </For>
      </ol>
    </nav>
  );
}
