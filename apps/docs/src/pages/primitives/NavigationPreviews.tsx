import { Page } from "../../components/docs/Doc";
import {
  Breadcrumb,
  Kbd,
  Pagination,
  SegmentedControl,
  Separator,
  Tabs,
} from "@nearui/solid/ui";
import { usePrimitives } from "./context";

export function SegmentedControlPreview() {
  const { view, setView } = usePrimitives();

  return (
    <Page
      title="Segmented control"
      lede="One value from a small set, switching as the arrow keys move."
    >
      <div class="flex flex-wrap items-center gap-3">
        <SegmentedControl
          label="Result view"
          value={view()}
          options={[
            { value: "list", label: "List" },
            { value: "board", label: "Board" },
            { value: "timeline", label: "Timeline" },
          ]}
          onChange={setView}
        />
        <span class="text-sm text-muted" aria-live="polite">Showing the {view()} view.</span>
      </div>
    </Page>
  );
}

export function TabsPreview() {
  return (
    <Page
      title="Tabs"
      lede="Tabs switch one panel at a time and move with the arrow keys."
    >
      <Tabs
        label="Workspace details"
        items={[
          { id: "members", label: "Members", content: <p>Three teams share this workspace.</p> },
          { id: "runs", label: "Runs", content: <p>Every run keeps its own step log.</p> },
          { id: "settings", label: "Settings", content: <p>Region and invite rules live here.</p> },
        ]}
      />
    </Page>
  );
}

export function BreadcrumbPreview() {
  return (
    <Page
      title="Breadcrumb"
      lede="Each crumb points at a real section of this page."
    >
      <Breadcrumb
        items={[
          { label: "Components", href: "#page-top" },
          { label: "Primitives", href: "#page-top" },
          { label: "Navigation" },
        ]}
      />
    </Page>
  );
}

export function PaginationPreview() {
  const { page, setPage } = usePrimitives();

  return (
    <Page
      title="Pagination"
      lede="The window keeps the first page, the last page and the current one in view."
    >
      <div class="flex flex-wrap items-center gap-3">
        <Pagination page={page()} pageCount={12} onChange={setPage} />
        <span class="text-sm text-muted" aria-live="polite">Page {page()} of 12</span>
      </div>
    </Page>
  );
}

export function KbdPreview() {
  return (
    <Page
      title="Kbd"
      lede="Keys are chips for shortcuts, not decoration."
    >
      <div class="flex flex-wrap items-center gap-2 text-sm text-muted">
        <span class="inline-flex items-center gap-1"><Kbd>Ctrl</Kbd><span>+</span><Kbd>K</Kbd> open search</span>
        <Separator vertical />
        <span class="inline-flex items-center gap-1"><Kbd>Shift</Kbd><span>+</span><Kbd>Enter</Kbd> run now</span>
      </div>
    </Page>
  );
}
