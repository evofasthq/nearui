import { createSignal, Show } from "solid-js";
import { Page, Section } from "../components/docs/Doc";
import { Badge, Button, Card, Checkbox, Separator, Switch, TextField } from "../components/ui/Primitives";

export default function Primitives() {
  const [email, setEmail] = createSignal("");
  const [digest, setDigest] = createSignal(true);
  const [live, setLive] = createSignal(false);
  const [saved, setSaved] = createSignal(false);
  const [status, setStatus] = createSignal("No action yet.");
  const [confirmDelete, setConfirmDelete] = createSignal(false);
  const [detailsOpen, setDetailsOpen] = createSignal(false);

  const summary = () =>
    `digest ${digest() ? "on" : "off"}, live ${live() ? "on" : "off"}, alerts to ${email() || "no address"}`;

  const save = () => {
    setSaved(true);
    setStatus(`Saved: ${summary()}.`);
    window.setTimeout(() => setSaved(false), 1400);
  };

  const reset = () => {
    setEmail("");
    setDigest(true);
    setLive(false);
    setConfirmDelete(false);
    setStatus("Reverted to the default settings.");
  };

  return (
    <Page
      title="Primitives"
      lede="Small, composable controls for product surfaces. Each primitive reads the shared token layer and keeps its interaction state close to the control."
    >
      <Section title="Buttons" note="Four intents, three sizes, and a loading state. Every button here changes the demo state and reports it below.">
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
      </Section>

      <Section title="Status" note="Badges are reserved for state or classification, not decoration.">
        <div class="flex flex-wrap items-center gap-2">
          <Badge>Draft</Badge>
          <Badge tone="info" dot>Review</Badge>
          <Badge tone="success" dot>Connected</Badge>
          <Badge tone="warning">Needs attention</Badge>
          <Badge tone="danger" dot>Failed</Badge>
        </div>
      </Section>

      <Section title="Form controls" note="Labels and supporting messages remain associated with their fields.">
        <Card title="Workspace settings" description="The controls below are live examples, not placeholder fields.">
          <div class="grid max-w-md gap-5">
            <TextField
              label="Notification email"
              type="email"
              placeholder="email@example.com"
              value={email()}
              onInput={(event) => setEmail(event.currentTarget.value)}
              hint="Used only for workspace alerts."
            />
            <Checkbox
              label="Include weekly digest"
              description="Send a compact summary every Monday."
              checked={digest()}
              onChange={(event) => setDigest(event.currentTarget.checked)}
            />
            <Switch
              label="Live notifications"
              description="Show new activity as it arrives."
              checked={live()}
              onChange={(event) => setLive(event.currentTarget.checked)}
            />
            <div class="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={save}>{saved() ? "Saved" : "Save settings"}</Button>
              <span class="text-sm text-muted" aria-live="polite">
                {email() ? `Alerts go to ${email()}` : "Enter an email to preview the destination."}
              </span>
            </div>
          </div>
        </Card>
      </Section>

      <Section title="Containers" note="Cards create a boundary for related content; separators divide without adding another surface.">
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
                aria-expanded={detailsOpen()}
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
      </Section>
    </Page>
  );
}
