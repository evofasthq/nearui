import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "@lucide/solid";
import { EmptyState } from "../empty-state/EmptyState";
import { Pagination } from "../pagination/Pagination";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../table/Table";

export type DataTableSortDirection = "asc" | "desc";

export type DataTableColumn<Row> = {
  id: string;
  header: string;
  /** Renders the cell. The index is relative to the current page. */
  cell: (row: Row, index: number) => JSX.Element;
  /** Supplying this makes the column sortable. */
  sortValue?: (row: Row) => string | number;
  align?: "left" | "center" | "right";
  class?: string;
};

export type DataTableEmpty = {
  title: string;
  description: string;
  action?: JSX.Element;
  icon?: JSX.Element;
};

export type DataTableProps<Row> = {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  /** Stable identity for a row; also used by row selection. */
  rowKey: (row: Row) => string;
  /** Accessible name of the table region. */
  label: string;
  /** Visible caption. Falls back to label. */
  caption?: string;
  /** Rows per page. Defaults to 10. */
  pageSize?: number;
  selectable?: boolean;
  /** Accessible name of a row checkbox. */
  selectionLabel?: (row: Row) => string;
  onSelectionChange?: (keys: string[]) => void;
  empty?: DataTableEmpty;
  stickyHeader?: boolean;
  class?: string;
  /** Additional class for the bordered table region. */
  tableClass?: string;
  /** Additional class for the table caption. */
  captionClass?: string;
  /** Additional class for the empty state shown when there are no rows. */
  emptyClass?: string;
  /** Additional class for the range and pagination row. */
  footerClass?: string;
  /** Additional class for the row range and selection summary. */
  rangeClass?: string;
};

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/**
 * A typed table with client-side sorting, pagination and optional row
 * selection. Rows are always supplied by the caller; nothing is invented.
 */
export function DataTable<Row>(props: DataTableProps<Row>) {
  const [sort, setSort] = createSignal<{ id: string; direction: DataTableSortDirection } | null>(null);
  const [page, setPage] = createSignal(1);
  const [selected, setSelected] = createSignal<Set<string>>(new Set());
  let selectAllRef: HTMLInputElement | undefined;

  const pageSize = () => Math.max(1, Math.floor(props.pageSize ?? 10));

  const sortedRows = createMemo(() => {
    const current = sort();
    if (!current) return props.rows;
    const column = props.columns.find((entry) => entry.id === current.id);
    if (!column?.sortValue) return props.rows;
    const valueOf = column.sortValue;
    return [...props.rows].sort((left, right) => {
      const a = valueOf(left);
      const b = valueOf(right);
      const result =
        typeof a === "number" && typeof b === "number" ? a - b : collator.compare(String(a), String(b));
      return current.direction === "asc" ? result : -result;
    });
  });

  const pageCount = () => Math.max(1, Math.ceil(sortedRows().length / pageSize()));
  const pageRows = createMemo(() => {
    const start = (page() - 1) * pageSize();
    return sortedRows().slice(start, start + pageSize());
  });
  const columnCount = () => props.columns.length + (props.selectable ? 1 : 0);

  createEffect(
    () => ({ page: page(), count: pageCount() }),
    ({ page: current, count }) => {
      if (current > count) setPage(count);
    },
  );

  const selectedCount = () => selected().size;
  const pageKeys = () => pageRows().map((row) => props.rowKey(row));
  const allSelected = () => pageKeys().length > 0 && pageKeys().every((key) => selected().has(key));
  const someSelected = () => pageKeys().some((key) => selected().has(key));

  createEffect(
    () => ({ some: someSelected(), all: allSelected() }),
    ({ some, all }) => {
      if (selectAllRef) selectAllRef.indeterminate = some && !all;
    },
  );

  const emitSelection = (next: Set<string>) => {
    setSelected(next);
    props.onSelectionChange?.([...next]);
  };

  const toggleRow = (key: string) => {
    const next = new Set(selected());
    if (next.has(key)) next.delete(key);
    else next.add(key);
    emitSelection(next);
  };

  const togglePage = () => {
    const next = new Set(selected());
    if (allSelected()) pageKeys().forEach((key) => next.delete(key));
    else pageKeys().forEach((key) => next.add(key));
    emitSelection(next);
  };

  const toggleSort = (column: DataTableColumn<Row>) => {
    const current = sort();
    if (!current || current.id !== column.id) setSort({ id: column.id, direction: "asc" });
    else if (current.direction === "asc") setSort({ id: column.id, direction: "desc" });
    else setSort(null);
    setPage(1);
  };

  const ariaSort = (column: DataTableColumn<Row>) => {
    if (!column.sortValue) return undefined;
    const current = sort();
    if (!current || current.id !== column.id) return "none" as const;
    return current.direction === "asc" ? ("ascending" as const) : ("descending" as const);
  };

  const rangeLabel = () => {
    const total = sortedRows().length;
    if (total === 0) return "No rows";
    const start = (page() - 1) * pageSize() + 1;
    const end = Math.min(total, page() * pageSize());
    return `Showing ${start}–${end} of ${total}`;
  };

  const empty = () =>
    props.empty ?? {
      title: "No rows to show",
      description: "Rows appear here when the data this table reads has entries.",
    };

  return (
    <div class={`min-w-0 ${props.class ?? ""}`}>
      <Table label={props.label} stickyHeader={props.stickyHeader} class={props.tableClass}>
        <TableCaption class={props.captionClass}>{props.caption ?? props.label}</TableCaption>
        <TableHeader>
          <TableRow>
            <Show when={props.selectable}>
              <TableHead class="w-10">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  class="ds-ring h-4 w-4 shrink-0 cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:h-6 pointer-coarse:w-6"
                  aria-label="Select all rows on this page"
                  checked={allSelected()}
                  disabled={pageRows().length === 0}
                  onChange={togglePage}
                />
              </TableHead>
            </Show>
            <For each={props.columns}>
              {(column) => (
                <TableHead aria-sort={ariaSort(column)} class={column.class}>
                  <Show
                    when={column.sortValue}
                    fallback={<span class="[overflow-wrap:anywhere]">{column.header}</span>}
                  >
                    <button
                      type="button"
                      class="ds-ring ds-press -mx-1 inline-flex max-w-full cursor-pointer items-center gap-1 rounded-sm px-1 py-0.5 text-left select-none hover:text-ink active:opacity-70 pointer-coarse:min-h-11"
                      onClick={() => toggleSort(column)}
                    >
                      <span class="min-w-0 [overflow-wrap:anywhere]">{column.header}</span>
                      <Show
                        when={sort()?.id === column.id}
                        fallback={<ChevronsUpDown size={12} aria-hidden="true" class="shrink-0 opacity-50" />}
                      >
                        <Show
                          when={sort()!.direction === "asc"}
                          fallback={<ArrowDown size={12} aria-hidden="true" class="shrink-0" />}
                        >
                          <ArrowUp size={12} aria-hidden="true" class="shrink-0" />
                        </Show>
                      </Show>
                    </button>
                  </Show>
                </TableHead>
              )}
            </For>
          </TableRow>
        </TableHeader>
        <TableBody>
          <Show
            when={sortedRows().length > 0}
            fallback={
              <TableRow>
                <TableCell colspan={columnCount()}>
                  <EmptyState title={empty().title} description={empty().description} action={empty().action} icon={empty().icon} class={props.emptyClass} />
                </TableCell>
              </TableRow>
            }
          >
            <For each={pageRows()}>
              {(row, index) => (
                <TableRow
                  hover
                  selected={props.selectable ? selected().has(props.rowKey(row)) : undefined}
                  aria-selected={(props.selectable) ? (selected().has(props.rowKey(row)) ? "true" : "false") : undefined}
                >
                  <Show when={props.selectable}>
                    <TableCell class="w-10">
                      <input
                        type="checkbox"
                        class="ds-ring h-4 w-4 shrink-0 cursor-pointer accent-primary pointer-coarse:h-6 pointer-coarse:w-6"
                        checked={selected().has(props.rowKey(row))}
                        aria-label={props.selectionLabel?.(row) ?? `Select row ${props.rowKey(row)}`}
                        onChange={() => toggleRow(props.rowKey(row))}
                      />
                    </TableCell>
                  </Show>
                  <For each={props.columns}>
                    {(column) => (
                      <TableCell align={column.align} class={column.class}>
                        {column.cell(row, index())}
                      </TableCell>
                    )}
                  </For>
                </TableRow>
              )}
            </For>
          </Show>
        </TableBody>
      </Table>
      <div class={`mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 ${props.footerClass ?? ""}`}>
        <p class={`text-sm tabular-nums text-muted ${props.rangeClass ?? ""}`} aria-live="polite">
          <span class="ds-fade-in inline-block">{rangeLabel()}</span>
          <Show when={props.selectable && selectedCount() > 0}> · {selectedCount()} selected</Show>
        </p>
        <Show when={pageCount() > 1}>
          <Pagination page={page()} pageCount={pageCount()} onChange={setPage} label={`${props.label} pages`} />
        </Show>
      </div>
    </div>
  );
}
