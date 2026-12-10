import { createSignal, createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ChevronDown } from "@lucide/solid";

export type AccordionItem = { id: string; title: string; content: JSX.Element };

export type AccordionProps = {
  items: AccordionItem[];
  label?: string;
  allowMultiple?: boolean;
  defaultOpen?: string[];
  class?: string;
  /** Additional class for each item wrapper. */
  itemClass?: string;
  /** Additional class for each trigger button. */
  triggerClass?: string;
  /** Additional class for the trigger title text. */
  titleClass?: string;
  /** Additional class for the disclosure icon. */
  iconClass?: string;
  /** Additional class for each open panel. */
  panelClass?: string;
};

export function Accordion(props: AccordionProps) {
  const base = createUniqueId();
  const [openIds, setOpenIds] = createSignal<string[]>(props.defaultOpen ?? []);

  const toggle = (id: string) => {
    setOpenIds((open) => {
      if (open.includes(id)) return open.filter((value) => value !== id);
      return props.allowMultiple ? [...open, id] : [id];
    });
  };

  return (
    <div class={`divide-y divide-border rounded-lg border border-border bg-surface shadow-card ${props.class ?? ""}`} aria-label={props.label}>
      <For each={props.items}>
        {(item) => {
          const open = () => openIds().includes(item.id);
          const triggerId = `${base}-${item.id}-trigger`;
          const panelId = `${base}-${item.id}-panel`;
          return (
            <div class={props.itemClass}>
              <h3>
                <button
                  type="button"
                  id={triggerId}
                  aria-expanded={(open() ? "true" : "false")}
                  aria-controls={panelId}
                  class={`ds-ring flex w-full min-w-0 cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left text-base font-medium text-ink transition-colors duration-[var(--aui-duration-instant)] hover:bg-subtle active:bg-border ${props.triggerClass ?? ""}`}
                  onClick={() => toggle(item.id)}
                >
                  <span class={`min-w-0 [overflow-wrap:anywhere] ${props.titleClass ?? ""}`}>{item.title}</span>
                  <ChevronDown
                    size={14}
                    aria-hidden="true"
                    class={`shrink-0 text-muted transition-transform duration-[var(--aui-duration-quick)] ease-[var(--aui-ease)] motion-reduce:transition-none ${open() ? "rotate-180" : ""} ${props.iconClass ?? ""}`}
                  />
                </button>
              </h3>
              <Show when={open()}>
                <div id={panelId} role="region" aria-labelledby={triggerId} class={`ds-fade-in min-w-0 px-4 pb-3 text-base text-muted [overflow-wrap:anywhere] ${props.panelClass ?? ""}`}>
                  {item.content}
                </div>
              </Show>
            </div>
          );
        }}
      </For>
    </div>
  );
}
