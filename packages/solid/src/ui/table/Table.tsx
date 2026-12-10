import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

type Align = "left" | "center" | "right";

const alignments: Record<Align, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export type TableProps = {
  children: JSX.Element;
  /** Accessible name of the keyboard-scrollable region around the table. */
  label?: string;
  /** Pins header cells to the top while the wrapper scrolls vertically. */
  stickyHeader?: boolean;
  /** Additional class for the scroll region wrapper. */
  class?: string;
  /** Additional class for the table element itself. */
  tableClass?: string;
};

/**
 * A native table inside a focusable horizontal scroll region, so narrow
 * viewports and keyboard users can reach every column.
 */
export function Table(props: TableProps) {
  return (
    <div
      role="region"
      aria-label={props.label ?? "Table"}
      tabindex={0}
      class={`ds-ring-inside min-w-0 max-w-full overflow-x-auto rounded-lg border border-border bg-surface ${
        props.stickyHeader ? "overflow-y-auto [&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-10" : ""
      } ${props.class ?? ""}`}
    >
      <table class={`w-full border-collapse text-left text-base text-ink ${props.tableClass ?? ""}`}>{props.children}</table>
    </div>
  );
}

export type TableHeaderProps = {
  children: JSX.Element;
  /** Pins this header row while the table body scrolls. */
  sticky?: boolean;
  class?: string;
};

export function TableHeader(props: TableHeaderProps) {
  return (
    <thead class={`${props.sticky ? "[&_th]:sticky [&_th]:top-0 [&_th]:z-10" : ""} ${props.class ?? ""}`}>
      {props.children}
    </thead>
  );
}

export type TableBodyProps = {
  children: JSX.Element;
  class?: string;
};

export function TableBody(props: TableBodyProps) {
  return <tbody class={props.class}>{props.children}</tbody>;
}

export type TableRowProps = Omit<JSX.HTMLAttributes<HTMLTableRowElement>, "children"> & {
  children?: JSX.Element;
  /** Tints the row to show that it is selected. */
  selected?: boolean;
  /** Tints the row on hover; use for rows that respond to a click. */
  hover?: boolean;
  class?: string;
};

export function TableRow(props: TableRowProps) {
  const local = props;
  const rowProps = omit(props, "children", "selected", "hover", "class");
  return (
    <tr
      {...rowProps}
      class={`border-b border-border last:border-0 ${local.hover ? "transition-colors duration-[var(--aui-duration-instant)] ease-[var(--aui-ease)] hover:bg-subtle" : ""} ${
        local.selected ? "bg-subtle" : ""
      } ${local.class ?? ""}`}
    >
      {local.children}
    </tr>
  );
}

export type TableHeadProps = Omit<JSX.ThHTMLAttributes<HTMLTableCellElement>, "children" | "align" | "scope"> & {
  children?: JSX.Element;
  align?: Align;
  scope?: "col" | "row" | "colgroup" | "rowgroup";
  class?: string;
};

export function TableHead(props: TableHeadProps) {
  const local = props;
  const cellProps = omit(props, "children", "align", "scope", "class");
  return (
    <th
      {...cellProps}
      scope={local.scope ?? "col"}
      class={`bg-surface px-3 py-2 text-sm font-medium text-muted ${alignments[local.align ?? "left"]} ${local.class ?? ""}`}
    >
      {local.children}
    </th>
  );
}

export type TableCellProps = Omit<JSX.TdHTMLAttributes<HTMLTableCellElement>, "children" | "align"> & {
  children?: JSX.Element;
  align?: Align;
  class?: string;
};

export function TableCell(props: TableCellProps) {
  const local = props;
  const cellProps = omit(props, "children", "align", "class");
  return (
    <td {...cellProps} class={`px-3 py-2 align-middle ${alignments[local.align ?? "left"]} ${local.class ?? ""}`}>
      {local.children}
    </td>
  );
}

export type TableCaptionProps = Omit<JSX.HTMLAttributes<HTMLTableCaptionElement>, "children"> & {
  children?: JSX.Element;
  class?: string;
};

export function TableCaption(props: TableCaptionProps) {
  const local = props;
  const captionProps = omit(props, "children", "class");
  return (
    <caption {...captionProps} class={`caption-top px-3 py-2 text-left text-sm text-muted ${local.class ?? ""}`}>
      {local.children}
    </caption>
  );
}
