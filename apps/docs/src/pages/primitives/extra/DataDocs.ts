import type { ComponentDoc } from "../componentDocs";

/**
 * Reference data for the extra data-display primitives. Keys are the kebab
 * component ids used by the primitives navigation.
 */
export const dataDocs: Record<string, ComponentDoc> = {
  table: {
    dependencies: ["solid-js"],
    props: [
      { name: "Table.children", type: "JSX.Element", description: "Caption, header and body parts of the table." },
      { name: "Table.label", type: "string", default: '"Table"', description: "Accessible name of the focusable scroll region around the table." },
      { name: "Table.stickyHeader", type: "boolean", default: "false", description: "Pins header cells while the wrapper scrolls vertically; pair with a height class." },
      { name: "Table.class", type: "string", description: "Extra classes on the scroll region." },
      { name: "TableHeader.children", type: "JSX.Element", description: "Header rows." },
      { name: "TableHeader.sticky", type: "boolean", default: "false", description: "Pins this header row without setting the wrapper option." },
      { name: "TableHeader.class", type: "string", description: "Extra classes on the thead." },
      { name: "TableBody.children", type: "JSX.Element", description: "Body rows." },
      { name: "TableBody.class", type: "string", description: "Extra classes on the tbody." },
      { name: "TableRow.children", type: "JSX.Element", description: "Header or data cells." },
      { name: "TableRow.selected", type: "boolean", default: "false", description: "Tints the row to show selection." },
      { name: "TableRow.hover", type: "boolean", default: "false", description: "Tints the row on hover for rows that respond to a click." },
      { name: "TableRow.class", type: "string", description: "Extra classes on the row; native tr attributes are passed through." },
      { name: "TableHead.children", type: "JSX.Element", description: "Header cell content." },
      { name: "TableHead.align", type: '"left" | "center" | "right"', default: '"left"', description: "Text alignment of the cell." },
      { name: "TableHead.scope", type: '"col" | "row" | "colgroup" | "rowgroup"', default: '"col"', description: "Scope for screen readers." },
      { name: "TableHead.class", type: "string", description: "Extra classes; native th attributes, including aria-sort, are passed through." },
      { name: "TableCell.children", type: "JSX.Element", description: "Cell content." },
      { name: "TableCell.align", type: '"left" | "center" | "right"', default: '"left"', description: "Text alignment of the cell." },
      { name: "TableCell.class", type: "string", description: "Extra classes; native td attributes, including colSpan, are passed through." },
      { name: "TableCaption.children", type: "JSX.Element", description: "Visible caption for the table." },
      { name: "TableCaption.class", type: "string", description: "Extra classes on the caption." },
    ],
    notes: [
      "The table wrapper is a focusable region, so horizontal scrolling stays available from the keyboard.",
      "A sticky header needs a height-limited wrapper, such as class=\"max-h-64\"; the wrapper then scrolls vertically.",
    ],
  },
  "data-table": {
    dependencies: ["solid-js", "lucide-solid (ArrowUp, ArrowDown, ChevronsUpDown)", "../table/Table", "../pagination/Pagination", "../empty-state/EmptyState"],
    props: [
      { name: "columns", type: "DataTableColumn<Row>[]", description: "Column definitions with id, header, cell renderer, optional sortValue, alignment and classes." },
      { name: "rows", type: "Row[]", description: "Caller-supplied rows; the table never invents entries." },
      { name: "rowKey", type: "(row: Row) => string", description: "Stable identity used by selection." },
      { name: "label", type: "string", description: "Accessible name of the table region and fallback caption." },
      { name: "caption", type: "string", description: "Visible caption; falls back to label." },
      { name: "pageSize", type: "number", default: "10", description: "Rows per page for client pagination." },
      { name: "selectable", type: "boolean", default: "false", description: "Adds a checkbox column and a select-all control for the current page." },
      { name: "selectionLabel", type: "(row: Row) => string", description: "Accessible name for a row checkbox." },
      { name: "onSelectionChange", type: "(keys: string[]) => void", description: "Called with the full selected key list after every change." },
      { name: "empty", type: "DataTableEmpty", description: "Title, description, icon and action shown when rows is empty." },
      { name: "stickyHeader", type: "boolean", default: "false", description: "Pins the header while the table scrolls." },
      { name: "class", type: "string", description: "Extra classes on the root wrapper." },
    ],
    notes: [
      "A column becomes sortable only when sortValue is supplied; the header cell carries aria-sort.",
      "Clicking a sortable header cycles ascending, descending and unsorted, and returns to the first page.",
      "Sorting and paging are client-side; onSelectionChange receives keys across pages, while select-all only affects the current page.",
    ],
  },
  chart: {
    dependencies: ["solid-js"],
    props: [
      { name: "kind", type: '"line" | "bar"', description: "Which series geometry to draw." },
      { name: "title", type: "string", description: "Visible heading, also used as the SVG title." },
      { name: "description", type: "string", description: "Supporting text and SVG description." },
      { name: "labels", type: "string[]", description: "Category labels, one per x position." },
      { name: "series", type: "ChartSeries[]", description: "Series with a label, values and an optional tone." },
      { name: "xLabel", type: "string", description: "Visible label under the category axis." },
      { name: "yLabel", type: "string", description: "Visible label beside the value axis." },
      { name: "formatValue", type: "(value: number) => string", description: "Formats tick labels and the hidden data table." },
      { name: "height", type: "number", default: "200", description: "Plot height in pixels; the width follows its container." },
      { name: "class", type: "string", description: "Extra classes on the figure." },
    ],
    notes: [
      "Series values are drawn exactly as supplied; non-finite values are skipped instead of being drawn as zero.",
      "Tones map to the palette tokens info, success, warning, danger, purple and teal.",
      "The same values are repeated in a visually-hidden table for screen-reader navigation, and no animation loop runs.",
    ],
  },
  "aspect-ratio": {
    dependencies: ["solid-js"],
    props: [
      { name: "ratio", type: "number", default: "16 / 9", description: "Width divided by height; invalid or non-positive values fall back to 16 / 9." },
      { name: "children", type: "JSX.Element", description: "Content sized against the reserved box." },
      { name: "class", type: "string", description: "Extra classes, such as a border or overflow clipping." },
    ],
    notes: ["The wrapper reserves its height with the CSS aspect-ratio property, so later content does not shift."],
  },
  resizable: {
    dependencies: ["solid-js"],
    props: [
      { name: "start", type: "JSX.Element", description: "Leading pane content." },
      { name: "end", type: "JSX.Element", description: "Trailing pane content." },
      { name: "label", type: "string", default: '"Resize panels"', description: "Accessible name of the separator." },
      { name: "defaultSize", type: "number", default: "50", description: "Initial width of the start pane as a percentage." },
      { name: "min", type: "number", default: "20", description: "Smallest width of the start pane as a percentage." },
      { name: "max", type: "number", default: "80", description: "Largest width of the start pane as a percentage." },
      { name: "class", type: "string", description: "Extra classes on the split container." },
    ],
    notes: [
      "The separator uses role=\"separator\" with aria-valuenow, so arrow keys resize it; Shift moves by ten percent and Home or End jumps to the limits.",
      "Pointer dragging captures the pointer, so the resize continues outside the thin separator.",
      "Below a 640px viewport the panes stack vertically and the resize control is replaced by a plain divider.",
    ],
  },
  carousel: {
    dependencies: ["solid-js", "lucide-solid (ChevronLeft, ChevronRight)", "../icon-button/IconButton"],
    props: [
      { name: "slides", type: "CarouselSlide[]", description: "Slides with an accessible label and content." },
      { name: "label", type: "string", description: "Accessible name of the carousel region." },
      { name: "class", type: "string", description: "Extra classes on the section." },
    ],
    notes: [
      "The section uses aria-roledescription=\"carousel\"; every slide is a group with aria-roledescription=\"slide\" and a position label.",
      "Focus the carousel and use ArrowLeft, ArrowRight, Home or End; the buttons, track scrolling and the slide counter stay in sync.",
      "There is no autoplay; reduced-motion preferences turn the programmatic smooth scroll into an instant jump.",
    ],
  },
  item: {
    dependencies: ["solid-js"],
    props: [
      { name: "title", type: "JSX.Element", description: "Primary row text." },
      { name: "description", type: "JSX.Element", description: "Supporting text below the title." },
      { name: "media", type: "JSX.Element", description: "Leading avatar, icon or image." },
      { name: "actions", type: "JSX.Element", description: "Trailing controls aligned to the top of the row." },
      { name: "class", type: "string", description: "Extra classes; other native li attributes are passed through." },
    ],
    notes: ["Item renders an li, so wrap it in a ul or ol; the list owns the dividers and outer surface."],
  },
  typography: {
    dependencies: ["solid-js", "solid-js/web (Dynamic)"],
    props: [
      { name: "Heading.level", type: "1 | 2 | 3 | 4 | 5 | 6", default: "2", description: "Selects the heading element and its default size." },
      { name: "Heading.size", type: "TypographySize", description: "Overrides the default type-scale step." },
      { name: "Heading.children", type: "JSX.Element", description: "Heading text." },
      { name: "Heading.class", type: "string", description: "Extra classes; native heading attributes are passed through." },
      { name: "Paragraph.size", type: "TypographySize", default: '"base"', description: "Type-scale step." },
      { name: "Paragraph.tone", type: '"default" | "muted"', default: '"default"', description: "Ink or muted text." },
      { name: "Paragraph.children", type: "JSX.Element", description: "Paragraph text." },
      { name: "Blockquote.attribution", type: "string", description: "Credit rendered in a cite element below the quote." },
      { name: "Blockquote.children", type: "JSX.Element", description: "Quoted content." },
      { name: "InlineCode.children", type: "JSX.Element", description: "Code text rendered in the mono stack." },
      { name: "List.items", type: "JSX.Element[]", description: "Items rendered as li elements." },
      { name: "List.ordered", type: "boolean", default: "false", description: "Renders an ol instead of a ul." },
      { name: "List.class", type: "string", description: "Extra classes on the list." },
    ],
    notes: [
      "Sizes come from the existing xs through 3xl scale; headings default from 3xl at level 1 down to base at level 6.",
      "Headings render the matching native h1–h6 element, so document structure stays intact.",
    ],
  },
};
