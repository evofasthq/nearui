import { For, Show } from "solid-js";
import { Page } from "../../components/docs/Doc";
import { Accordion, Avatar, Button, Card, ScrollArea, Separator } from "../../components/ui";
import { usePrimitives } from "./context";

export function AvatarPreview() {
  return (
    <Page
      title="Avatar"
      lede="Initials or a picture, with a status dot that names its state for screen readers."
    >
      <div class="flex flex-wrap items-center gap-4">
        <Avatar name="Design Team" size="sm" />
        <Avatar name="Platform Team" size="md" status="online" />
        <Avatar name="Support Team" size="lg" status="busy" />
        <div class="flex flex-wrap items-center gap-3 text-sm text-muted">
          <span class="inline-flex items-center gap-1.5"><Avatar name="Ops Team" size="sm" status="away" /> Away</span>
          <span class="inline-flex items-center gap-1.5"><Avatar name="Docs Team" size="sm" status="offline" /> Offline</span>
        </div>
      </div>
    </Page>
  );
}

export function CardPreview() {
  const { detailsOpen, setDetailsOpen } = usePrimitives();

  return (
    <Page
      title="Card"
      lede="Cards create a boundary for related content, with optional action and footer slots."
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <Card title="With a footer" description="A compact content boundary." footer={<span class="text-sm text-muted">Footer slot</span>}>
          <p class="text-base text-muted">The body stays intentionally quiet so the action and content hierarchy remain clear.</p>
        </Card>
        <Card
          title="With an action"
          action={
            <Button
              variant="ghost"
              size="sm"
              aria-expanded={(detailsOpen() ? "true" : "false")}
              aria-controls="card-details"
              onClick={() => setDetailsOpen((open) => !open)}
            >
              {detailsOpen() ? "Hide details" : "Show details"}
            </Button>
          }
        >
          <div class="grid gap-3">
            <p class="text-base text-muted">Use an action only when it has a destination or state change.</p>
            <Show when={detailsOpen()}>
              <p id="card-details" class="text-sm text-ink">
                This line appears when the card action is pressed, and the action label reports its own state.
              </p>
            </Show>
            <Separator label="or" />
            <p class="text-sm text-muted">The separator can carry a meaningful label.</p>
          </div>
        </Card>
      </div>
    </Page>
  );
}

export function SeparatorPreview() {
  return (
    <Page
      title="Separator"
      lede="A rule that divides related items without creating another surface."
    >
      <div class="grid max-w-md gap-6">
        <div class="grid gap-2">
          <p class="text-sm text-muted">Between inline items</p>
          <div class="flex flex-wrap items-center gap-2 text-sm text-muted">
            <span>Runs</span>
            <Separator vertical />
            <span>Schedules</span>
            <Separator vertical />
            <span>Settings</span>
          </div>
        </div>
        <div class="grid gap-2">
          <p class="text-sm text-muted">With a label</p>
          <Separator label="or" />
          <p class="text-sm text-muted">The label can carry a meaningful word.</p>
        </div>
      </div>
    </Page>
  );
}

export function AccordionPreview() {
  return (
    <Page
      title="Accordion"
      lede="A single open group by default; the trigger reports its own expanded state."
    >
      <Accordion
        defaultOpen={["runs"]}
        items={[
          { id: "runs", title: "How a run is recorded", content: "Every run keeps each step, its tool call and the time it took." },
          { id: "retention", title: "How long data is kept", content: "Run logs stay for 30 days, then roll into a weekly summary." },
          { id: "access", title: "Who can read a run", content: "Workspace members can read runs; only admins can delete them." },
        ]}
      />
    </Page>
  );
}

export function ScrollAreaPreview() {
  return (
    <Page title="Scroll area" lede="A constrained region that keeps native wheel, touch, and keyboard scrolling.">
      <ScrollArea class="h-48 max-w-md rounded-lg border border-border" ariaLabel="Example run steps">
        <ul class="divide-y divide-border">
          <For each={Array.from({ length: 15 }, (_, index) => index + 1)}>
            {(step) => <li class="px-4 py-3 text-base text-ink">Example step {step}</li>}
          </For>
        </ul>
      </ScrollArea>
    </Page>
  );
}
