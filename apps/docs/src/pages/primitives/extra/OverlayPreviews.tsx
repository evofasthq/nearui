import { createSignal, For } from "solid-js";
import { Copy, Play, Trash2 } from "@lucide/solid";
import { Page } from "../../../components/docs/Doc";
import { Badge } from "../../../components/ui/badge/Badge";
import { Button } from "../../../components/ui/button/Button";
import { Checkbox } from "../../../components/ui/checkbox/Checkbox";
import { Link } from "../../../components/ui/link/Link";
import { Avatar } from "../../../components/ui/avatar/Avatar";
import { AlertDialog } from "../../../components/ui/alert-dialog/AlertDialog";
import { Sheet, type SheetSide } from "../../../components/ui/sheet/Sheet";
import { Drawer } from "../../../components/ui/drawer/Drawer";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../../../components/ui/hover-card/HoverCard";
import { ContextMenu } from "../../../components/ui/context-menu/ContextMenu";
import { Menubar } from "../../../components/ui/menubar/Menubar";
import { NavigationMenu } from "../../../components/ui/navigation-menu/NavigationMenu";
import { Command } from "../../../components/ui/command/Command";
import { Direction } from "../../../components/ui/direction/Direction";

export function AlertDialogPreview() {
  const [open, setOpen] = createSignal(false);
  const [status, setStatus] = createSignal("No deletion requested.");

  return (
    <Page
      title="Alert dialog"
      lede="A short confirmation that traps focus, starts on Cancel, and dismisses only through its actions: Escape and the backdrop stay inert."
    >
      <div class="flex flex-wrap items-center gap-3">
        <Button variant="danger" onClick={() => setOpen(true)}>
          Delete run
        </Button>
        <span class="text-sm text-muted" aria-live="polite">
          {status()}
        </span>
      </div>
      <AlertDialog
        open={open()}
        onOpenChange={setOpen}
        title="Delete this run?"
        description="The run and its step log leave the sample list."
        destructive
        confirmLabel="Delete run"
        onConfirm={() => {
          setOpen(false);
          setStatus("Sample run deleted.");
        }}
        onCancel={() => setStatus("Deletion cancelled.")}
      >
        <p>Exported logs stay in storage, so you can still download them later.</p>
      </AlertDialog>
    </Page>
  );
}

export function SheetPreview() {
  const [open, setOpen] = createSignal(false);
  const [side, setSide] = createSignal<SheetSide>("right");
  const sides: SheetSide[] = ["left", "right", "top", "bottom"];

  return (
    <Page title="Sheet" lede="An edge panel that keeps the page behind it visible and traps focus until it closes.">
      <div class="flex flex-wrap gap-2">
        <For each={sides}>
          {(value) => (
            <Button
              size="sm"
              variant={side() === value ? "secondary" : "ghost"}
              onClick={() => {
                setSide(value);
                setOpen(true);
              }}
            >
              Open {value}
            </Button>
          )}
        </For>
      </div>
      <Sheet
        open={open()}
        onOpenChange={setOpen}
        side={side()}
        title="Sample run details"
        description={`Anchored to the ${side()} edge of this demo.`}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Close
            </Button>
            <Button size="sm" onClick={() => setOpen(false)}>
              Keep changes
            </Button>
          </>
        }
      >
        <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt class="text-muted">Run</dt>
          <dd class="text-ink">sample-run-42</dd>
          <dt class="text-muted">Region</dt>
          <dd class="text-ink">eu-west (sample)</dd>
          <dt class="text-muted">Steps</dt>
          <dd class="text-ink">6 sample steps</dd>
        </dl>
        <p class="mt-4 text-sm">The body scrolls on its own when the sample details grow past the viewport.</p>
      </Sheet>
    </Page>
  );
}

export function DrawerPreview() {
  const [open, setOpen] = createSignal(false);

  return (
    <Page title="Drawer" lede="A bottom sheet on small screens that becomes a centered panel from the sm breakpoint. It has no drag handling.">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open run filters
      </Button>
      <Drawer
        open={open()}
        onOpenChange={setOpen}
        title="Run filters"
        description="Filters apply to the sample run list only."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Reset
            </Button>
            <Button size="sm" onClick={() => setOpen(false)}>
              Apply
            </Button>
          </>
        }
      >
        <div class="grid gap-3">
          <Checkbox label="Include archived runs" description="Archived sample runs stay visible." checked />
          <Checkbox label="Only failed steps" description="Hide runs where every sample step passed." />
          <Checkbox label="Owned by this workspace" description="A labelled sample filter." disabled />
        </div>
        <p class="mt-4 text-sm">Escape, the backdrop, and the close button all dismiss the drawer.</p>
      </Drawer>
    </Page>
  );
}

export function HoverCardPreview() {
  return (
    <Page title="Hover card" lede="Opens on hover, focus, or tap; Escape and focus leaving the card close it again.">
      <div class="flex flex-wrap items-center gap-3">
        <HoverCard>
          <HoverCardTrigger>
            <Button variant="secondary">@release-bot</Button>
          </HoverCardTrigger>
          <HoverCardContent label="Release bot profile">
            <div class="flex items-start gap-3">
              <Avatar name="Release bot" size="sm" status="online" />
              <div class="min-w-0">
                <p class="text-base font-medium text-ink">Release bot</p>
                <p class="mt-0.5 text-sm text-muted">Posts deploy notes in this workspace.</p>
              </div>
            </div>
            <div class="mt-3 flex flex-wrap gap-1.5">
              <Badge tone="info">Automation</Badge>
              <Badge>Sample profile</Badge>
            </div>
            <p class="mt-3">
              <Link href="#release-bot" size="sm">
                View profile
              </Link>
            </p>
          </HoverCardContent>
        </HoverCard>
        <span class="text-sm text-muted">Hover, tab to it, or tap it.</span>
      </div>
    </Page>
  );
}

export function ContextMenuPreview() {
  const [status, setStatus] = createSignal("Nothing chosen yet.");

  return (
    <Page title="Context menu" lede="Opens where you right-click, or from the keyboard with Shift+F10 or Enter on the focused area.">
      <div class="grid gap-3">
        <ContextMenu
          label="Sample run actions"
          items={[
            { label: "Retry from failed step", icon: <Play size={14} />, onSelect: () => setStatus("Retrying from the sample step.") },
            { label: "Copy run link", icon: <Copy size={14} />, shortcut: "⌘C", onSelect: () => setStatus("Sample link copied.") },
            { label: "Export log", disabled: true },
            { label: "Delete run", icon: <Trash2 size={14} />, danger: true, separatorBefore: true, onSelect: () => setStatus("Sample run deleted.") },
          ]}
        >
          <div class="rounded-lg border border-dashed border-border bg-subtle p-6 text-center">
            <p class="text-base font-medium text-ink">Sample run area</p>
            <p class="mt-1 text-sm text-muted">Right-click here, or focus this area and press Shift+F10 or Enter.</p>
          </div>
        </ContextMenu>
        <span class="text-sm text-muted" aria-live="polite">
          {status()}
        </span>
      </div>
    </Page>
  );
}

export function MenubarPreview() {
  const [status, setStatus] = createSignal("No menu command run.");

  return (
    <Page title="Menubar" lede="Arrow keys rove between menus, Down opens one, Right opens a submenu, and Escape restores focus.">
      <div class="grid gap-3">
        <Menubar
          label="Sample workspace"
          menus={[
            {
              label: "File",
              items: [
                { label: "New sample run", shortcut: "⌘N", onSelect: () => setStatus("Sample run created.") },
                { label: "Duplicate run", onSelect: () => setStatus("Sample run duplicated.") },
                {
                  label: "Share",
                  items: [
                    { label: "Copy link", onSelect: () => setStatus("Sample link copied.") },
                    { label: "Email snapshot", disabled: true },
                  ],
                },
              ],
            },
            {
              label: "Edit",
              items: [
                { label: "Rename run", onSelect: () => setStatus("Sample run renamed.") },
                { label: "Archive run", onSelect: () => setStatus("Sample run archived.") },
              ],
            },
            {
              label: "Run",
              items: [
                { label: "Retry from failed step", shortcut: "R", onSelect: () => setStatus("Retrying from the sample step.") },
                { label: "Delete run", danger: true, onSelect: () => setStatus("Sample run deleted.") },
              ],
            },
          ]}
        />
        <span class="text-sm text-muted" aria-live="polite">
          {status()}
        </span>
      </div>
    </Page>
  );
}

export function NavigationMenuPreview() {
  return (
    <Page title="Navigation menu" lede="A nav landmark of real links, with separate disclosure buttons for optional panels.">
      <NavigationMenu
        label="Sample workspace navigation"
        items={[
          { label: "Overview", href: "#overview", current: true },
          {
            label: "Runs",
            href: "#runs",
            items: [
              { label: "Active runs", href: "#active-runs", description: "Sample runs that are still moving." },
              { label: "Run history", href: "#run-history", description: "Finished sample runs." },
            ],
          },
          {
            label: "Settings",
            href: "#settings",
            items: [
              { label: "Workspace", href: "#workspace-settings", description: "Sample workspace preferences." },
              { label: "Members", href: "#members", description: "Sample access list." },
            ],
          },
        ]}
      />
      <p class="mt-4 text-sm text-muted">The top-level labels stay real anchors; the chevron button opens the panel.</p>
    </Page>
  );
}

export function CommandPreview() {
  const [status, setStatus] = createSignal("Nothing run yet.");

  return (
    <Page title="Command" lede="A searchable combobox feeding a listbox: type to filter, arrow through results, and press Enter to run.">
      <div class="grid max-w-md gap-3">
        <Command
          label="Sample commands"
          placeholder="Search sample commands…"
          items={[
            { label: "Create sample run", group: "Runs", hint: "⌘N", keywords: ["new", "start"], onSelect: () => setStatus("Create sample run") },
            { label: "Retry failed step", group: "Runs", keywords: ["again", "rerun"], onSelect: () => setStatus("Retry failed step") },
            { label: "Archive run", group: "Runs", keywords: ["hide"], onSelect: () => setStatus("Archive run") },
            { label: "Open workspace settings", group: "Workspace", keywords: ["preferences"], onSelect: () => setStatus("Open workspace settings") },
            { label: "Invite a member", group: "Workspace", onSelect: () => setStatus("Invite a member") },
            { label: "Export log", group: "Workspace", disabled: true },
          ]}
        />
        <span class="text-sm text-muted" aria-live="polite">
          Last command: {status()}
        </span>
      </div>
    </Page>
  );
}

export function DirectionPreview() {
  return (
    <Page title="Direction" lede="A wrapper that applies dir so logical layout and text alignment follow the chosen direction.">
      <div class="grid gap-3 sm:grid-cols-2">
        <Direction dir="ltr" class="min-w-0 rounded-md border border-border bg-surface p-3">
          <p class="text-xs text-muted">ltr</p>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <Badge>Sample label</Badge>
            <span class="text-sm text-muted">Reading starts on the left.</span>
          </div>
          <div class="mt-3 flex items-center justify-between gap-2 rounded-sm bg-subtle px-2 py-1.5">
            <span class="text-sm text-ink">Start</span>
            <span class="text-sm text-ink">End</span>
          </div>
        </Direction>
        <Direction dir="rtl" class="min-w-0 rounded-md border border-border bg-surface p-3">
          <p class="text-xs text-muted">rtl</p>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <Badge>نص تجريبي</Badge>
            <span class="text-sm text-muted">Reading starts on the right.</span>
          </div>
          <div class="mt-3 flex items-center justify-between gap-2 rounded-sm bg-subtle px-2 py-1.5">
            <span class="text-sm text-ink">البداية</span>
            <span class="text-sm text-ink">النهاية</span>
          </div>
        </Direction>
      </div>
    </Page>
  );
}
