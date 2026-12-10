import { createSignal, For } from "solid-js";
import { FolderOpen, LayoutDashboard } from "@lucide/solid";
import { AppHeader } from "../../../../../packages/solid/src/ui/app-header/AppHeader";
import { AppFooter } from "../../../../../packages/solid/src/ui/app-footer/AppFooter";
import { Screen } from "../../../../../packages/solid/src/ui/screen/Screen";
import { Sidebar } from "../../../../../packages/solid/src/ui/sidebar/Sidebar";
import { Button } from "../../../../../packages/solid/src/ui/button/Button";
import { Page } from "../../components/docs/Doc";

export function AppHeaderPreview() {
  const [editing, setEditing] = createSignal(false);
  return (
    <Page title="App header" lede="A top bar for the current view and its actions. Content wraps when space is limited.">
      <div class="rounded-lg border border-border bg-page">
        <AppHeader actions={<Button class="min-h-11" onClick={() => setEditing(!editing())}>{editing() ? "Done" : "Edit"}</Button>}>
          <span aria-live="polite">{editing() ? "Editing workspace" : "Workspace"}</span>
        </AppHeader>
        <div class="p-4 text-sm text-muted">{editing() ? "Editing is enabled for this preview." : "Select Edit to change the header state."}</div>
      </div>
    </Page>
  );
}

export function AppFooterPreview() {
  const [saved, setSaved] = createSignal(false);
  return (
    <Page title="App footer" lede="A bottom bar for status, secondary information and contextual actions.">
      <div class="rounded-lg border border-border bg-page">
        <div class="p-4 text-sm text-ink">Sample document</div>
        <AppFooter actions={<Button class="min-h-11" disabled={saved()} onClick={() => setSaved(true)}>Save draft</Button>}>
          <span role="status">{saved() ? "Draft saved in preview" : "Unsaved draft"}</span>
        </AppFooter>
      </div>
    </Page>
  );
}

export function ScreenPreview() {
  const [current, setCurrent] = createSignal("overview");
  const groups = [{ label: "Workspace", items: [
    { id: "overview", label: "Overview", icon: <LayoutDashboard size={16} />, onSelect: () => setCurrent("overview") },
    { id: "files", label: "Files", icon: <FolderOpen size={16} />, onSelect: () => setCurrent("files") },
  ] }];
  const title = () => current() === "overview" ? "Overview" : "Files";

  return (
    <Page title="Screen" lede="Compose a full-height workspace with a collapsible sidebar, header, scrolling content and footer.">
      <div class="h-96 rounded-lg border border-border">
        <Screen
          sidebar={<Sidebar title="Workspace" label="Preview navigation" groups={groups} current={current()} />}
          header={<AppHeader actions={<Button class="min-h-11" disabled={current() === "overview"} onClick={() => setCurrent("overview")}>Reset view</Button>}>{title()}</AppHeader>}
          footer={<AppFooter><span role="status">Current section: {title()}</span></AppFooter>}
          contentAs="section"
          contentLabel="Preview content"
          contentClass="p-4"
        >
          <h2 class="text-md font-medium text-ink">{title()}</h2>
          <p class="mt-2 text-sm text-muted">{current() === "overview" ? "Choose Files in the navigation to switch views." : "There are no files in this preview."}</p>
          <ul class="mt-4 divide-y divide-border border-y border-border">
            <For each={["Sidebar", "Header", "Content", "Footer", "Navigation", "Scrolling", "Layout"]}>
              {(name) => <li class="py-3 text-sm text-ink">Layout region: {name}</li>}
            </For>
          </ul>
        </Screen>
      </div>
      <div class="h-32 rounded-lg border border-border">
        <Screen header={<AppHeader>Embedded screen</AppHeader>} contentAs="section" contentLabel="Embedded preview" contentClass="p-4">
          <p class="text-sm text-muted">Sidebar and footer are optional.</p>
        </Screen>
      </div>
    </Page>
  );
}
