import { createSignal, Show } from "solid-js";
import { Page } from "../../components/docs/Doc";
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  Progress,
  Rating,
  Skeleton,
  Spinner,
  pushToast,
} from "../../components/ui";
import { usePrimitives } from "./context";

export function BadgePreview() {
  return (
    <Page
      title="Badge"
      lede="Badges are reserved for state or classification, not decoration."
    >
      <div class="flex flex-wrap items-center gap-2">
        <Badge>Draft</Badge>
        <Badge tone="info" dot>Review</Badge>
        <Badge tone="success" dot>Connected</Badge>
        <Badge tone="warning">Needs attention</Badge>
        <Badge tone="danger" dot>Failed</Badge>
      </div>
    </Page>
  );
}

export function RatingPreview() {
  const [value, setValue] = createSignal(0);
  return (
    <Page title="Rating" lede="Select a rating with the pointer or arrow keys; select the same value to clear it.">
      <div class="grid gap-3">
        <Rating label="Run quality" value={value()} onChange={setValue} />
        <p class="text-sm text-muted" aria-live="polite">{value() ? `${value()} of 5 selected` : "No rating selected"}</p>
      </div>
    </Page>
  );
}

export function SpinnerPreview() {
  return (
    <Page
      title="Spinner"
      lede="A labelled spinner for work in flight, in two sizes."
    >
      <div class="flex items-center gap-4">
        <Spinner label="Loading runs" />
        <Spinner size="lg" />
      </div>
    </Page>
  );
}

export function SkeletonPreview() {
  return (
    <Page
      title="Skeleton"
      lede="A placeholder for shape before the content arrives."
    >
      <div class="max-w-md">
        <Skeleton lines={3} />
      </div>
    </Page>
  );
}

export function ProgressPreview() {
  const { uploaded, setUploaded } = usePrimitives();

  return (
    <Page
      title="Progress"
      lede="A known length with the current value announced as text."
    >
      <div class="grid max-w-md gap-4">
        <Progress
          label="Upload progress"
          value={uploaded()}
          hint={`${uploaded()}% of the archive sent`}
        />
        <Button size="sm" variant="secondary" onClick={() => setUploaded((value) => (value >= 100 ? 0 : value + 20))}>
          Advance upload
        </Button>
      </div>
    </Page>
  );
}

export function AlertPreview() {
  const { showNotice, setShowNotice, setStatus } = usePrimitives();

  return (
    <Page
      title="Alert"
      lede="Tone carries the status, the title carries the fact, and only the danger tone interrupts."
    >
      <div class="grid gap-3">
        <Show when={showNotice()}>
          <Alert tone="info" title="Scheduled maintenance" onDismiss={() => setShowNotice(false)}>
            Example notice: sync jobs will pause during maintenance.
          </Alert>
        </Show>
        <Alert tone="success" title="Region check passed">
          Example status for a completed check.
        </Alert>
        <Alert
          tone="warning"
          title="Invite link expires tomorrow"
          action={
            <Button size="sm" variant="secondary" onClick={() => setStatus("Invite link rotated.")}>
              Rotate link
            </Button>
          }
        >
          Anyone with the current link loses access after it expires.
        </Alert>
        <Alert tone="danger" title="Billing address missing">
          Runs stop once the trial ends until an address is added.
        </Alert>
      </div>
    </Page>
  );
}

export function ToastPreview() {
  const { status, setStatus } = usePrimitives();

  return (
    <Page
      title="Toast"
      lede="Each toast carries its own countdown bar, pausing while you read. One close control sits at the top left of the stack."
    >
      <div class="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => pushToast({ title: "Run queued", description: "It starts once a worker is free.", tone: "success", duration: 6000 })}
        >
          Queue a run
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => pushToast({ title: "Couldn't sync", description: "The region didn't respond. Try again in a minute.", tone: "danger", duration: 8000 })}
        >
          Break a sync
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            pushToast({
              title: "File moved to trash",
              description: "budget-2027.xlsx",
              action: { label: "Undo", onSelect: () => setStatus("File restored.") },
              duration: 7000,
            })
          }
        >
          Move a file
        </Button>
        <span class="text-sm text-muted" aria-live="polite">{status()}</span>
      </div>
    </Page>
  );
}

export function EmptyStatePreview() {
  const { setStatus } = usePrimitives();

  return (
    <Page
      title="Empty state"
      lede="Names why the list is empty and the one action that fills it."
    >
      <EmptyState
        framed
        title="No runs yet"
        description="Start a run to see its steps, tool calls and cost here."
        action={<Button size="sm" onClick={() => setStatus("First run queued.")}>Start a run</Button>}
      />
    </Page>
  );
}
