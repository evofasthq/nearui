import { createSignal, For, Show } from "solid-js";
import { Page, Section } from "../components/docs/Doc";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  IconButton,
  Kbd,
  Progress,
  Radio,
  SegmentedControl,
  Select,
  Separator,
  Skeleton,
  Spinner,
  Switch,
  Tabs,
  TextArea,
  TextField,
  Tooltip,
} from "../components/ui";

const regions = ["eu-west", "us-east", "ap-south"];

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="5.5" y="5.5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4" />
      <path d="M10 5.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v4.5A1.5 1.5 0 0 0 4 10h1.5" fill="none" stroke="currentColor" stroke-width="1.4" />
    </svg>
  );
}

export default function Primitives() {
  const [email, setEmail] = createSignal("");
  const [digest, setDigest] = createSignal(true);
  const [live, setLive] = createSignal(false);
  const [saved, setSaved] = createSignal(false);
  const [status, setStatus] = createSignal("No action yet.");
  const [confirmDelete, setConfirmDelete] = createSignal(false);
  const [detailsOpen, setDetailsOpen] = createSignal(false);
  const [note, setNote] = createSignal("");
  const [region, setRegion] = createSignal(regions[0]);
  const [invite, setInvite] = createSignal("admins");
  const [view, setView] = createSignal("list");
  const [pressed, setPressed] = createSignal(false);
  const [uploaded, setUploaded] = createSignal(40);

  const emailError = () => (email() && !email().includes("@") ? "Enter an address with an @" : undefined);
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
      lede="Small, composable controls for product surfaces. Each primitive reads the shared token layer, keeps its own folder, and owns its interaction state."
    >
      <Section title="Buttons" note="Four intents, three sizes, and a loading state. Every button changes the demo state and reports it below.">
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

      <Section title="Icon buttons" note="The icon carries the picture, the label carries the name. Pressed state is a toggle, not a style.">
        <div class="flex flex-wrap items-center gap-3">
          <Tooltip label="Add member">
            <IconButton label="Add member" variant="outline" onClick={() => setStatus("Add member pressed.")}>
              <PlusIcon />
            </IconButton>
          </Tooltip>
          <Tooltip label="Copy link">
            <IconButton label="Copy link" onClick={() => setStatus("Link copied.")}>
              <CopyIcon />
            </IconButton>
          </Tooltip>
          <Tooltip label="Add filter">
            <IconButton label="Add filter" variant="solid" size="sm">
              <PlusIcon />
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
            <CopyIcon />
          </IconButton>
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

      <Section title="Form fields" note="Labels and supporting messages stay associated with their fields. Validation runs as you type.">
        <Card title="Workspace settings" description="The controls below are live examples, not placeholder fields.">
          <div class="grid max-w-md gap-5">
            <TextField
              label="Notification email"
              type="email"
              placeholder="email@example.com"
              value={email()}
              onInput={(event) => setEmail(event.currentTarget.value)}
              error={emailError()}
              hint="Used only for workspace alerts."
            />
            <TextArea
              label="Run description"
              placeholder="What should this run do?"
              value={note()}
              maxLength={160}
              hint="Shown in the run list."
              onInput={(event) => setNote(event.currentTarget.value)}
            />
            <Select
              label="Data region"
              value={region()}
              hint="Where new data is stored."
              onChange={(event) => setRegion(event.currentTarget.value)}
            >
              <For each={regions}>
                {(value) => <option value={value}>{value}</option>}
              </For>
            </Select>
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
            <fieldset class="grid gap-2">
              <legend class="mb-1 text-base font-medium text-ink">Who can invite members</legend>
              <Radio
                name="invite"
                value="admins"
                label="Admins only"
                description="Members join by request."
                checked={invite() === "admins"}
                onChange={() => setInvite("admins")}
              />
              <Radio
                name="invite"
                value="everyone"
                label="Everyone"
                description="Any member can send an invite."
                checked={invite() === "everyone"}
                onChange={() => setInvite("everyone")}
              />
            </fieldset>
            <div class="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={save}>{saved() ? "Saved" : "Save settings"}</Button>
              <span class="text-sm text-muted" aria-live="polite">
                {email() ? `Alerts go to ${email()}` : "Enter an email to preview the destination."}
              </span>
            </div>
            <p class="text-sm text-muted">
              Region {region()}, invites {invite() === "admins" ? "admins only" : "open to everyone"}.
            </p>
          </div>
        </Card>
      </Section>

      <Section title="Feedback" note="Spinner for work in flight, skeleton for shape before content, progress for a known length.">
        <div class="grid gap-6 sm:grid-cols-2">
          <div class="grid content-start gap-4">
            <div class="flex items-center gap-4">
              <Spinner label="Loading runs" />
              <Spinner size="lg" />
            </div>
            <Skeleton lines={3} />
          </div>
          <div class="grid content-start gap-4">
            <Progress
              label="Upload progress"
              value={uploaded()}
              hint={`${uploaded()}% of the archive sent`}
            />
            <Button size="sm" variant="secondary" onClick={() => setUploaded((value) => (value >= 100 ? 0 : value + 20))}>
              Advance upload
            </Button>
          </div>
        </div>
      </Section>

      <Section title="Identity" note="Initials or a picture, with a status dot that names its state for screen readers.">
        <div class="flex flex-wrap items-center gap-4">
          <Avatar name="Design Team" size="sm" />
          <Avatar name="Platform Team" size="md" status="online" />
          <Avatar name="Support Team" size="lg" status="busy" />
          <div class="flex flex-wrap items-center gap-3 text-sm text-muted">
            <span class="inline-flex items-center gap-1.5"><Avatar name="Ops Team" size="sm" status="away" /> Away</span>
            <span class="inline-flex items-center gap-1.5"><Avatar name="Docs Team" size="sm" status="offline" /> Offline</span>
          </div>
        </div>
      </Section>

      <Section title="Navigation" note="A segmented control switches one value; tabs switch one panel. Both move with the arrow keys.">
        <div class="grid gap-6">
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
          <Tabs
            label="Workspace details"
            items={[
              { id: "members", label: "Members", content: <p>Three teams share this workspace.</p> },
              { id: "runs", label: "Runs", content: <p>Every run keeps its own step log.</p> },
              { id: "settings", label: "Settings", content: <p>Region and invite rules live here.</p> },
            ]}
          />
        </div>
      </Section>

      <Section title="Keyboard" note="Keys are chips for shortcuts, not decoration.">
        <div class="flex flex-wrap items-center gap-2 text-sm text-muted">
          <span class="inline-flex items-center gap-1"><Kbd>Ctrl</Kbd><span>+</span><Kbd>K</Kbd> open search</span>
          <Separator vertical />
          <span class="inline-flex items-center gap-1"><Kbd>Shift</Kbd><span>+</span><Kbd>Enter</Kbd> run now</span>
        </div>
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
