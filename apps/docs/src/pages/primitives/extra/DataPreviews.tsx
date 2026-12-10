import { createSignal, For, Show } from "solid-js";
import { Page, Section } from "../../../components/docs/Doc";
import { Avatar } from "../../../components/ui/avatar/Avatar";
import { Badge } from "../../../components/ui/badge/Badge";
import { Button } from "../../../components/ui/button/Button";
import { Tag } from "../../../components/ui/tag/Tag";
import { AspectRatio } from "../../../components/ui/aspect-ratio/AspectRatio";
import { Carousel } from "../../../components/ui/carousel/Carousel";
import { Chart } from "../../../components/ui/chart/Chart";
import { DataTable, type DataTableColumn } from "../../../components/ui/data-table/DataTable";
import { Item } from "../../../components/ui/item/Item";
import { Resizable } from "../../../components/ui/resizable/Resizable";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table/Table";
import { Blockquote, Heading, InlineCode, List, Paragraph } from "../../../components/ui/typography/Typography";

type SampleRow = { id: string; name: string; stage: string; items: number };

const sampleRows: SampleRow[] = [
  { id: "alpha", name: "Sample alpha", stage: "Ready", items: 3 },
  { id: "beta", name: "Sample beta", stage: "Paused", items: 1 },
  { id: "gamma", name: "Sample gamma", stage: "Ready", items: 5 },
  { id: "delta", name: "Sample delta", stage: "Draft", items: 2 },
  { id: "epsilon", name: "Sample epsilon", stage: "Ready", items: 4 },
  { id: "zeta", name: "Sample zeta", stage: "Paused", items: 1 },
];

const sampleColumns: DataTableColumn<SampleRow>[] = [
  {
    id: "name",
    header: "Name",
    cell: (row) => <span class="font-medium text-ink">{row.name}</span>,
    sortValue: (row) => row.name,
  },
  {
    id: "stage",
    header: "Stage",
    cell: (row) => (
      <Badge tone={row.stage === "Ready" ? "success" : row.stage === "Paused" ? "warning" : "neutral"}>{row.stage}</Badge>
    ),
    sortValue: (row) => row.stage,
  },
  {
    id: "items",
    header: "Items",
    align: "right",
    cell: (row) => <span class="tabular-nums">{row.items}</span>,
    sortValue: (row) => row.items,
  },
];

const emptyRows: SampleRow[] = [];

const itemRows = [
  {
    name: "Sample item one",
    description: "A row with a leading avatar, a title, supporting text and a trailing status.",
  },
  {
    name: "Sample item two",
    description: "Rows stay aligned when the description wraps onto a second line.",
  },
  {
    name: "Sample item three",
    description: "Actions stay at the top right of the row.",
  },
];

export function TablePreview() {
  return (
    <Page title="Table" lede="Native table parts in a keyboard-scrollable region, with an optional pinned header.">
      <Section title="Basic table" note="Sample rows for layout only; every cell is caller content.">
        <Table label="Sample table" class="max-w-md">
          <TableCaption>Sample rows for layout only</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Step</TableHead>
              <TableHead>Detail</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Sample step one</TableCell>
              <TableCell>Queued</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Sample step two</TableCell>
              <TableCell>Running</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Sample step three</TableCell>
              <TableCell>Done</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Section>

      <Section
        title="Sticky header"
        note="The wrapper gets a height limit, so the header stays in place while the body scrolls."
      >
        <Table label="Sample steps" stickyHeader class="max-h-48 max-w-md">
          <TableHeader>
            <TableRow>
              <TableHead>Step</TableHead>
              <TableHead>Detail</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <For each={Array.from({ length: 8 }, (_, index) => index + 1)}>
              {(step) => (
                <TableRow hover>
                  <TableCell>Sample step {step}</TableCell>
                  <TableCell>Sample detail {step}</TableCell>
                </TableRow>
              )}
            </For>
          </TableBody>
        </Table>
      </Section>
    </Page>
  );
}

export function DataTablePreview() {
  const [selected, setSelected] = createSignal<string[]>([]);

  return (
    <Page
      title="Data table"
      lede="A typed table with sorting, client pagination and optional row selection. The caller supplies every row."
    >
      <Section title="Sorting, paging and selection" note="Sample data for layout only; sorting and paging happen in the browser.">
        <DataTable
          label="Sample queue"
          caption="Sample queue rows for layout only"
          columns={sampleColumns}
          rows={sampleRows}
          rowKey={(row) => row.id}
          pageSize={3}
          selectable
          selectionLabel={(row) => `Select ${row.name}`}
          onSelectionChange={setSelected}
        />
        <Show when={selected().length > 0}>
          <p class="text-sm text-muted" aria-live="polite">
            {selected().length} selected
          </p>
        </Show>
      </Section>

      <Section title="Empty state" note="When the rows array is empty the table keeps its header and explains the gap.">
        <DataTable
          label="Sample empty table"
          caption="Sample empty table for layout only"
          columns={sampleColumns}
          rows={emptyRows}
          rowKey={(row) => row.id}
          empty={{
            title: "No sample rows",
            description: "The sample set is empty, so the table shows its empty state.",
          }}
        />
      </Section>
    </Page>
  );
}

export function ChartPreview() {
  const lineSeries = [
    { label: "Sample runs", values: [12, 18, 15, 24, 21, 27], tone: "info" as const },
    { label: "Sample retries", values: [2, 3, 1, 4, 2, 3], tone: "warning" as const },
  ];
  const barSeries = [
    { label: "Sample queued", values: [8, 6, 9, 5], tone: "success" as const },
    { label: "Sample failed", values: [1, 2, 0, 1], tone: "danger" as const },
  ];

  return (
    <Page
      title="Chart"
      lede="Line and bar plots with visible axes, a text legend and the same values in a screen-reader table."
    >
      <Section title="Line" note="Sample values for layout only; the chart draws exactly what it is given.">
        <Chart
          kind="line"
          title="Sample weekly activity"
          description="Two sample series across six labelled days."
          labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]}
          series={lineSeries}
          xLabel="Day"
          yLabel="Sample count"
          height={180}
          class="max-w-xl"
        />
      </Section>

      <Section title="Bar" note="Bars share a zero baseline, so negative values would grow downward.">
        <Chart
          kind="bar"
          title="Sample queue states"
          description="Two sample series across four labelled periods."
          labels={["P1", "P2", "P3", "P4"]}
          series={barSeries}
          xLabel="Period"
          yLabel="Sample count"
          height={180}
          class="max-w-xl"
        />
      </Section>
    </Page>
  );
}

export function AspectRatioPreview() {
  return (
    <Page title="Aspect ratio" lede="Reserves a proportional box before its content paints, so nothing shifts underneath.">
      <div class="grid max-w-xl gap-4 sm:grid-cols-2">
        <div class="grid gap-2">
          <AspectRatio ratio={16 / 9} class="overflow-hidden rounded-lg border border-border bg-subtle">
            <div class="flex h-full flex-col items-center justify-center gap-1 p-3 text-center">
              <p class="text-base font-medium text-ink">16 : 9</p>
              <p class="text-sm text-muted">Placeholder area</p>
            </div>
          </AspectRatio>
          <p class="text-sm text-muted">Widescreen media.</p>
        </div>
        <div class="grid gap-2">
          <AspectRatio ratio={1} class="overflow-hidden rounded-lg border border-border bg-subtle">
            <div class="flex h-full flex-col items-center justify-center gap-1 p-3 text-center">
              <p class="text-base font-medium text-ink">1 : 1</p>
              <p class="text-sm text-muted">Placeholder area</p>
            </div>
          </AspectRatio>
          <p class="text-sm text-muted">A square thumbnail.</p>
        </div>
      </div>
    </Page>
  );
}

export function ResizablePreview() {
  return (
    <Page
      title="Resizable"
      lede="Drag the divider, or focus it and use the arrow keys. Below 640px the panes stack and the drag control goes away."
    >
      <Resizable
        label="Resize sample panes"
        defaultSize={40}
        min={25}
        max={70}
        class="rounded-lg border border-border bg-surface md:h-64"
        start={
          <div class="h-full overflow-y-auto p-4">
            <p class="text-base font-medium text-ink">Start pane</p>
            <For each={Array.from({ length: 6 }, (_, index) => index + 1)}>
              {(entry) => <p class="mt-1 text-sm text-muted">Sample line {entry}</p>}
            </For>
          </div>
        }
        end={
          <div class="h-full overflow-y-auto p-4">
            <p class="text-base font-medium text-ink">End pane</p>
            <p class="mt-1 text-sm text-muted">
              The separator reports its percentage through aria-valuenow. Arrow keys move it by two percent, Shift plus
              an arrow moves it by ten, and Home or End jumps to the limits.
            </p>
          </div>
        }
      />
    </Page>
  );
}

export function CarouselPreview() {
  return (
    <Page title="Carousel" lede="A scroll-snap track with explicit buttons and keyboard arrows. It never advances on its own.">
      <Carousel
        label="Sample slides"
        slides={[
          {
            label: "First sample slide",
            content: (
              <div class="grid gap-1">
                <p class="text-base font-medium text-ink">First sample slide</p>
                <p class="text-sm text-muted">
                  Every slide is a labelled group, and the live region above the track reports the current position.
                </p>
              </div>
            ),
          },
          {
            label: "Second sample slide",
            content: (
              <div class="grid gap-1">
                <p class="text-base font-medium text-ink">Second sample slide</p>
                <p class="text-sm text-muted">
                  The track uses scroll snapping, so a swipe or a button press settles on a whole slide.
                </p>
              </div>
            ),
          },
          {
            label: "Third sample slide",
            content: (
              <div class="grid gap-1">
                <p class="text-base font-medium text-ink">Third sample slide</p>
                <p class="text-sm text-muted">
                  Focus the carousel and use the arrow, Home or End keys to move without a pointer.
                </p>
              </div>
            ),
          },
        ]}
      />
    </Page>
  );
}

export function ItemPreview() {
  const [opened, setOpened] = createSignal<string | null>(null);

  return (
    <Page title="Item" lede="A list row that holds media, a title, supporting text and trailing actions.">
      <ul class="divide-y divide-border rounded-lg border border-border bg-surface">
        <For each={itemRows}>
          {(row, index) => (
            <Item
              media={<Avatar name={`Sample team ${index() + 1}`} size="sm" />}
              title={row.name}
              description={row.description}
              actions={
                <>
                  <Tag tone="neutral">Sample</Tag>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Open ${row.name}`}
                    onClick={() => setOpened(row.name)}
                  >
                    Open
                  </Button>
                </>
              }
            />
          )}
        </For>
      </ul>
      <Show when={opened()}>
        {(name) => (
          <p class="text-sm text-muted" aria-live="polite">
            Opened {name()}.
          </p>
        )}
      </Show>
      <p class="text-sm text-muted">
        Item renders an <InlineCode>li</InlineCode>, so its parent should be a list. The members are placeholders, not
        records.
      </p>
    </Page>
  );
}

export function TypographyPreview() {
  return (
    <Page title="Typography" lede="Headings, paragraphs, quotes, inline code and lists built from the existing type scale.">
      <Section title="Headings" note="The level picks the element; size can override the default scale step.">
        <div class="grid gap-2">
          <Heading level={1}>Heading level 1</Heading>
          <Heading level={2}>Heading level 2</Heading>
          <Heading level={3}>Heading level 3</Heading>
          <Heading level={4}>Heading level 4</Heading>
          <Heading level={5} size="base">
            Heading level 5, sized base
          </Heading>
        </div>
      </Section>

      <Section title="Body copy">
        <Paragraph>
          Body text uses the 13px base step. Inline code such as <InlineCode>pnpm dev</InlineCode> keeps the mono stack
          and a subtle backing.
        </Paragraph>
        <Paragraph tone="muted" size="sm">
          Muted supporting text can step down to the small size.
        </Paragraph>
        <Blockquote attribution="Sample attribution">
          A quote keeps the hairline rule on its leading edge and credits whoever said it.
        </Blockquote>
      </Section>

      <Section title="Lists">
        <div class="grid gap-4 sm:grid-cols-2">
          <List
            items={[
              "Sample unordered item one",
              "Sample unordered item two with enough text to wrap onto another line",
              "Sample unordered item three",
            ]}
          />
          <List
            ordered
            items={["Sample ordered item one", "Sample ordered item two", "Sample ordered item three"]}
          />
        </div>
      </Section>
    </Page>
  );
}
