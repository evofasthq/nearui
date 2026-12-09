import { Show } from "solid-js";
import { Copy, Pin, Plus } from "@lucide/solid";
import { Page } from "../../components/docs/Doc";
import { Button, IconButton, Tooltip } from "../../components/ui";
import { usePrimitives } from "./context";

export function ButtonPreview() {
  const {
    setEmail,
    setDigest,
    setLive,
    status,
    setStatus,
    confirmDelete,
    setConfirmDelete,
    summary,
    save,
    reset,
  } = usePrimitives();

  return (
    <Page
      title="Button"
      lede="Four intents, three sizes, and a loading state. Every button changes the demo state and reports it below."
    >
      <div class="grid gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <Button onClick={save}>Save changes</Button>
          <Button variant="secondary" onClick={() => setStatus(`Preview: ${summary()}.`)}>
            Preview
          </Button>
          <Button variant="ghost" onClick={reset}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setConfirmDelete(true);
              setStatus("Delete needs confirmation.");
            }}
          >
            Delete
          </Button>
          <Button loading>Saving</Button>
        </div>

        <Show when={confirmDelete()}>
          <div class="flex flex-wrap items-center gap-2 rounded-md bg-danger-soft px-3 py-2">
            <span class="text-sm text-ink">Delete this workspace and its settings?</span>
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                setEmail("");
                setDigest(false);
                setLive(false);
                setConfirmDelete(false);
                setStatus("Workspace deleted. Settings reset.");
              }}
            >
              Confirm delete
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setConfirmDelete(false);
                setStatus("Delete cancelled.");
              }}
            >
              Keep workspace
            </Button>
          </div>
        </Show>

        <p class="text-sm text-muted" aria-live="polite">{status()}</p>
      </div>
    </Page>
  );
}

export function IconButtonPreview() {
  const { setStatus, pressed, setPressed } = usePrimitives();

  return (
    <Page
      title="Icon button"
      lede="The icon carries the picture, the label carries the name. Pressed state is a toggle, not a style."
    >
      <div class="flex flex-wrap items-center gap-3">
        <Tooltip label="Add member">
          <IconButton label="Add member" variant="outline" onClick={() => setStatus("Add member pressed.")}>
            <Plus size={16} aria-hidden="true" />
          </IconButton>
        </Tooltip>
        <Tooltip label="Copy link">
          <IconButton label="Copy link" onClick={() => setStatus("Link copied.")}>
            <Copy size={16} aria-hidden="true" />
          </IconButton>
        </Tooltip>
        <Tooltip label="Add filter">
          <IconButton label="Add filter" variant="solid" size="sm">
            <Plus size={16} aria-hidden="true" />
          </IconButton>
        </Tooltip>
        <IconButton
          label="Pin view"
          pressed={pressed()}
          onClick={() => {
            setPressed((value) => !value);
            setStatus(pressed() ? "View pinned." : "View unpinned.");
          }}
        >
          <Pin size={16} aria-hidden="true" />
        </IconButton>
      </div>
    </Page>
  );
}
