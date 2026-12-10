import { Page } from "../../components/docs/Doc";
import { Button, Dialog, DropdownMenu, Popover, PopoverContent, PopoverTrigger, Tooltip } from "@nearui/solid/ui";
import { usePrimitives } from "./context";

export function DialogPreview() {
  const { dialogOpen, setDialogOpen, setStatus } = usePrimitives();

  return (
    <Page
      title="Dialog"
      lede="Focus moves inside, Tab cycles within, Escape and the backdrop close it, then focus returns to the trigger."
    >
      <Button variant="secondary" onClick={() => setDialogOpen(true)}>Open run dialog</Button>
      <Dialog
        open={dialogOpen()}
        onClose={() => setDialogOpen(false)}
        title="Delete run?"
        description="This removes the run and its step log."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                setDialogOpen(false);
                setStatus("Run deleted.");
              }}
            >
              Delete run
            </Button>
          </>
        }
      >
        Runs cannot be restored after deletion. Exported logs stay in your storage.
      </Dialog>
    </Page>
  );
}

export function DropdownMenuPreview() {
  const { status, setStatus } = usePrimitives();

  return (
    <Page
      title="Dropdown menu"
      lede="Arrow keys move, Escape closes, and every item that claims an action runs one."
    >
      <div class="flex flex-wrap items-center gap-3">
        <DropdownMenu
          label="Run actions"
          groups={[
            {
              label: "Run",
              items: [
                { label: "Retry from failed step", shortcut: "R", onSelect: () => setStatus("Retrying from the failed step.") },
                { label: "Duplicate run", onSelect: () => setStatus("Run duplicated.") },
                { label: "Export log", shortcut: "E", disabled: true },
              ],
            },
            {
              items: [{ label: "Delete run", danger: true, onSelect: () => setStatus("Run deleted from the menu.") }],
            },
          ]}
        >
          Run actions
        </DropdownMenu>
        <span class="text-sm text-muted" aria-live="polite">{status()}</span>
      </div>
    </Page>
  );
}

export function TooltipPreview() {
  return (
    <Page
      title="Tooltip"
      lede="A short name for a control, shown on hover and keyboard focus."
    >
      <div class="flex flex-wrap items-center gap-3">
        <Tooltip label="Create a run">
          <Button variant="secondary">Create a run</Button>
        </Tooltip>
        <Tooltip label="Copies the run link">
          <Button variant="secondary">Copy link</Button>
        </Tooltip>
        <Tooltip label="Archive this run">
          <Button variant="ghost">Archive</Button>
        </Tooltip>
      </div>
    </Page>
  );
}

export function PopoverPreview() {
  return (
    <Page title="Popover" lede="An anchored panel for focused controls, with Escape and outside-click dismissal.">
      <Popover label="Run settings" placement="bottom-start">
        <PopoverTrigger>Run settings</PopoverTrigger>
        <PopoverContent class="w-64">
          <h2 class="text-base font-medium text-ink">Run settings</h2>
          <p class="mt-1 text-sm text-muted">Change the run settings before starting.</p>
          <label class="mt-3 flex items-center gap-2 text-base text-ink">
            <input type="checkbox" /> Include step logs
          </label>
        </PopoverContent>
      </Popover>
    </Page>
  );
}
