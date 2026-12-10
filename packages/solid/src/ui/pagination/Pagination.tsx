import { For, Show } from "solid-js";

export type PaginationProps = {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  label?: string;
  class?: string;
  /** Extra classes for the previous and next buttons. */
  buttonClass?: string;
  /** Extra classes for every page button. */
  pageClass?: string;
  /** Extra classes for the current page button. */
  activePageClass?: string;
  /** Extra classes for the ellipsis between distant pages. */
  ellipsisClass?: string;
};

function pageWindow(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const sorted = [...pages].filter((value) => value > 0 && value <= pageCount).sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((value, index) => {
    if (index > 0 && value - sorted[index - 1] > 1) result.push("gap");
    result.push(value);
  });
  return result;
}

export function Pagination(props: PaginationProps) {
  const pageCount = () => Math.max(1, props.pageCount);
  const current = () => Math.min(pageCount(), Math.max(1, props.page));
  const go = (page: number) => {
    const next = Math.min(pageCount(), Math.max(1, page));
    if (next !== current()) props.onChange(next);
  };

  return (
    <nav aria-label={props.label ?? "Pagination"} class={`flex flex-wrap items-center gap-1 ${props.class ?? ""}`}>
      <button
        type="button"
        class={`ds-ring ds-press h-7 pointer-coarse:min-h-11 cursor-pointer rounded-md border border-control-border bg-surface px-2.5 text-sm text-ink shadow-card select-none hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-50 ${props.buttonClass ?? ""}`}
        disabled={current() === 1}
        onClick={() => go(current() - 1)}
      >
        Previous
      </button>
      <For each={pageWindow(current(), pageCount())}>
        {(entry) => (
          <Show
            when={entry !== "gap"}
            fallback={<span class={`px-1 text-sm text-muted ${props.ellipsisClass ?? ""}`} aria-hidden="true">…</span>}
          >
            <button
              type="button"
              aria-current={entry === current() ? "page" : undefined}
              aria-label={`Page ${entry}`}
              class={`ds-ring ds-press h-7 min-w-7 pointer-coarse:min-h-11 pointer-coarse:min-w-11 cursor-pointer rounded-md px-2 text-sm tabular-nums select-none ${
                entry === current()
                  ? "border border-control-border bg-subtle font-medium text-ink ds-pressed"
                  : "text-muted hover:bg-subtle hover:text-ink"
              } ${props.pageClass ?? ""} ${entry === current() ? (props.activePageClass ?? "") : ""}`}
              onClick={() => go(entry as number)}
            >
              {entry}
            </button>
          </Show>
        )}
      </For>
      <button
        type="button"
        class={`ds-ring ds-press h-7 pointer-coarse:min-h-11 cursor-pointer rounded-md border border-control-border bg-surface px-2.5 text-sm text-ink shadow-card select-none hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-50 ${props.buttonClass ?? ""}`}
        disabled={current() === pageCount()}
        onClick={() => go(current() + 1)}
      >
        Next
      </button>
    </nav>
  );
}
