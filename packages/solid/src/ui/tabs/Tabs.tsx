import { createSignal, createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type TabItem = { id: string; label: string; content: JSX.Element };

export type TabsProps = {
  items: TabItem[];
  label: string;
  class?: string;
  /** Extra classes for the tablist. */
  listClass?: string;
  /** Extra classes for every tab button. */
  tabClass?: string;
  /** Extra classes for the active tab panel. */
  panelClass?: string;
};

export function Tabs(props: TabsProps) {
  const base = createUniqueId();
  const [selected, setSelected] = createSignal<string | undefined>(undefined);

  const active = () => {
    const items = props.items;
    const current = selected();
    return current !== undefined && items.some((item) => item.id === current) ? current : items[0]?.id;
  };

  const focusAt = (index: number) => {
    const items = props.items;
    if (items.length === 0) return;
    const next = (index + items.length) % items.length;
    setSelected(items[next].id);
    document.getElementById(`${base}-tab-${items[next].id}`)?.focus();
  };

  return (
    <div class={props.class}>
      <div role="tablist" aria-label={props.label} class={`flex flex-wrap gap-1 border-b border-border ${props.listClass ?? ""}`}>
        <For each={props.items}>
          {(item, index) => (
            <button
              type="button"
              role="tab"
              id={`${base}-tab-${item.id}`}
              aria-selected={(active() === item.id ? "true" : "false")}
              aria-controls={active() === item.id ? `${base}-panel-${item.id}` : undefined}
              tabindex={active() === item.id ? 0 : -1}
              class={`ds-ring -mb-px max-w-full pointer-coarse:min-h-12 cursor-pointer border-b-2 px-3 py-2 text-base transition-[border-color,color] duration-[var(--aui-duration-quick)] ease-[var(--aui-ease)] [overflow-wrap:anywhere] active:opacity-70 ${
                active() === item.id ? "border-primary text-ink" : "border-transparent text-muted hover:border-border-strong hover:text-ink"
              } ${props.tabClass ?? ""}`}
              onClick={() => setSelected(item.id)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  focusAt(index() + 1);
                } else if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  focusAt(index() - 1);
                } else if (event.key === "Home") {
                  event.preventDefault();
                  focusAt(0);
                } else if (event.key === "End") {
                  event.preventDefault();
                  focusAt(props.items.length - 1);
                }
              }}
            >
              {item.label}
            </button>
          )}
        </For>
      </div>
      <For each={props.items}>
        {(item) => (
          <Show when={active() === item.id}>
            <div
              role="tabpanel"
              id={`${base}-panel-${item.id}`}
              aria-labelledby={`${base}-tab-${item.id}`}
              tabindex={0}
              class={`ds-fade-in min-w-0 pt-3 text-base text-muted [overflow-wrap:anywhere] ${props.panelClass ?? ""}`}
            >
              {item.content}
            </div>
          </Show>
        )}
      </For>
    </div>
  );
}
