import { createEffect, createMemo, createSignal, createUniqueId, For, Show } from "solid-js";
import { Search } from "@lucide/solid";

export type CommandItem = {
  label: string;
  hint?: string;
  group?: string;
  keywords?: string[];
  disabled?: boolean;
  onSelect?: (item: CommandItem) => void;
};

export type CommandProps = {
  items: CommandItem[];
  label?: string;
  placeholder?: string;
  emptyMessage?: string;
  class?: string;
  /** Extra classes for the search row. */
  searchClass?: string;
  /** Extra classes for the search input. */
  inputClass?: string;
  /** Extra classes for the scrollable option list. */
  listClass?: string;
  /** Extra classes for each group heading. */
  groupHeadingClass?: string;
  /** Extra classes for each option row. */
  itemClass?: string;
  /** Extra classes for the empty-state message. */
  emptyClass?: string;
  /** Extra classes for the footer hint row. */
  footerClass?: string;
};

type CommandEntry = { item: CommandItem; index: number };

export function Command(props: CommandProps) {
  const base = createUniqueId();
  const [query, setQuery] = createSignal("");
  const [activeIndex, setActiveIndex] = createSignal(0);
  let list: HTMLDivElement | undefined;

  const filtered = createMemo(() => {
    const terms = query().trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return props.items;
    return props.items.filter((item) => {
      const haystack = [item.label, item.group ?? "", ...(item.keywords ?? [])].join(" ").toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  });

  const selectable = createMemo(() => {
    const entries: CommandEntry[] = [];
    filtered().forEach((item, index) => {
      if (!item.disabled) entries.push({ item, index });
    });
    return entries;
  });

  const groups = createMemo(() => {
    const result: { label?: string; entries: CommandEntry[] }[] = [];
    filtered().forEach((item, index) => {
      const last = result[result.length - 1];
      if (last && last.label === item.group) last.entries.push({ item, index });
      else result.push({ label: item.group, entries: [{ item, index }] });
    });
    return result;
  });

  const activeEntry = () => selectable().find((entry) => entry.index === activeIndex());

  const move = (direction: number) => {
    const entries = selectable();
    if (entries.length === 0) return;
    const current = entries.findIndex((entry) => entry.index === activeIndex());
    const next = (current + direction + entries.length) % entries.length;
    setActiveIndex(entries[next].index);
  };

  createEffect(
    () => filtered(),
    (entries) => {
      setActiveIndex(entries.findIndex((item) => !item.disabled));
    },
  );

  createEffect(
    () => activeIndex(),
    (index) => {
    queueMicrotask(() => {
      const option = list?.querySelector<HTMLElement>(`[data-command-index="${index}"]`);
      if (!list || !option) return;
      const listRect = list.getBoundingClientRect();
      const optionRect = option.getBoundingClientRect();
      if (optionRect.top < listRect.top) list.scrollTop -= listRect.top - optionRect.top;
      else if (optionRect.bottom > listRect.bottom) list.scrollTop += optionRect.bottom - listRect.bottom;
    });
    },
  );

  const run = (item: CommandItem) => {
    if (item.disabled) return;
    item.onSelect?.(item);
  };

  return (
    <div class={`overflow-hidden rounded-lg border border-border bg-surface shadow-card ${props.class ?? ""}`}>
      <div class={`relative border-b border-border ${props.searchClass ?? ""}`}>
        <Search size={14} aria-hidden="true" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${base}-listbox`}
          aria-autocomplete="list"
          aria-activedescendant={activeEntry() ? `${base}-option-${activeEntry()!.index}` : undefined}
          aria-label={props.label ?? "Search commands"}
          autocomplete="off"
          spellcheck={false}
          placeholder={props.placeholder ?? "Search commands…"}
          value={query()}
          class={`ds-ring-inside h-10 w-full rounded-t-lg bg-surface pr-3 pl-9 text-base text-ink placeholder:text-placeholder ${props.inputClass ?? ""}`}
          onInput={(event) => setQuery(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              move(1);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              move(-1);
            } else if (event.key === "Enter") {
              event.preventDefault();
              const entry = activeEntry();
              if (entry) run(entry.item);
            } else if (event.key === "Escape" && query()) {
              event.preventDefault();
              setQuery("");
            }
          }}
        />
      </div>

      <div
        ref={list}
        id={`${base}-listbox`}
        role="listbox"
        aria-label={props.label ?? "Commands"}
        class={`max-h-72 overflow-y-auto overscroll-contain p-1 ${props.listClass ?? ""}`}
        onMouseDown={(event) => event.preventDefault()}
      >
        <Show
          when={filtered().length > 0}
          fallback={
            <div role="status" aria-live="polite" class={`ds-fade-in px-3 py-6 text-center text-sm text-muted [overflow-wrap:anywhere] ${props.emptyClass ?? ""}`}>
              {props.emptyMessage ?? (query() ? `No commands match “${query()}”.` : "No commands available.")}
            </div>
          }
        >
          <For each={groups()}>
            {(group) => (
              <div role={group.label ? "group" : undefined} aria-label={group.label}>
                <Show when={group.label}>
                  <div aria-hidden="true" class={`px-2 pt-1.5 pb-1 text-xs text-muted ${props.groupHeadingClass ?? ""}`}>
                    {group.label}
                  </div>
                </Show>
                <For each={group.entries}>
                  {(entry) => (
                    <div
                      id={`${base}-option-${entry.index}`}
                      role="option"
                      aria-selected={(activeIndex() === entry.index ? "true" : "false")}
                      aria-disabled={(entry.item.disabled ? "true" : undefined)}
                      data-command-index={entry.index}
                      class={`flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-base transition-[background-color] duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] ${
                        entry.item.disabled ? "cursor-not-allowed opacity-50" : "text-ink"
                      } ${activeIndex() === entry.index ? "bg-subtle" : ""} ${props.itemClass ?? ""}`}
                      onPointerEnter={() => {
                        if (!entry.item.disabled) setActiveIndex(entry.index);
                      }}
                      onClick={() => run(entry.item)}
                    >
                      <span class="min-w-0 flex-1 [overflow-wrap:anywhere]">{entry.item.label}</span>
                      <Show when={entry.item.hint}>
                        <span class="shrink-0 text-xs text-muted">{entry.item.hint}</span>
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            )}
          </For>
        </Show>
      </div>

      <div class={`flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border px-3 py-2 text-xs text-muted ${props.footerClass ?? ""}`}>
        <span class="inline-flex items-center gap-1">
          <kbd class="font-mono">↑↓</kbd> navigate
        </span>
        <span class="inline-flex items-center gap-1">
          <kbd class="font-mono">↵</kbd> select
        </span>
        <span class="inline-flex items-center gap-1">
          <kbd class="font-mono">esc</kbd> clear
        </span>
      </div>
    </div>
  );
}
