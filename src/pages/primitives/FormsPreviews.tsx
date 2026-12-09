import { createSignal, For } from "solid-js";
import { Page } from "../../components/docs/Doc";
import {
  Button,
  Card,
  Checkbox,
  FormField,
  NumberInput,
  Radio,
  Select,
  Slider,
  Switch,
  TagInput,
  TextArea,
  TextField,
  ToggleGroup,
} from "../../components/ui";
import { regions, usePrimitives } from "./context";

export function FormFieldPreview() {
  const [value, setValue] = createSignal("");
  return (
    <Page title="Form field" lede="A label and accessible hint or error around a control of your choice.">
      <div class="max-w-md">
        <FormField label="Workspace name" hint="Shown to members." error={value().length > 0 && value().length < 3 ? "Use at least three characters." : undefined} required>
          {(control) => <input {...control} class="ds-ring-inside h-9 rounded-md border border-control-border bg-surface px-3 text-base text-ink" value={value()} onInput={(event) => setValue(event.currentTarget.value)} />}
        </FormField>
      </div>
    </Page>
  );
}

export function TextFieldPreview() {
  const { email, setEmail, emailError } = usePrimitives();

  return (
    <Page
      title="Text field"
      lede="Labels and supporting messages stay associated with the field. Validation runs as you type."
    >
      <div class="grid max-w-md gap-3">
        <TextField
          label="Notification email"
          type="email"
          placeholder="email@example.com"
          value={email()}
          onInput={(event) => setEmail(event.currentTarget.value)}
          error={emailError()}
          hint="Used only for workspace alerts."
        />
        <p class="text-sm text-muted" aria-live="polite">
          {email() ? `Alerts go to ${email()}` : "Enter an email to preview the destination."}
        </p>
      </div>
    </Page>
  );
}

export function TextAreaPreview() {
  const { note, setNote } = usePrimitives();

  return (
    <Page
      title="Text area"
      lede="A multi-line field with a hint and a live character count."
    >
      <div class="max-w-md">
        <TextArea
          label="Run description"
          placeholder="What should this run do?"
          value={note()}
          maxlength={160}
          hint="Shown in the run list."
          onInput={(event) => setNote(event.currentTarget.value)}
        />
      </div>
    </Page>
  );
}

export function SelectPreview() {
  const { region, setRegion } = usePrimitives();

  return (
    <Page
      title="Select"
      lede="A native option list with a label and a hint that explains the choice."
    >
      <div class="max-w-md">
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
      </div>
    </Page>
  );
}

export function CheckboxPreview() {
  const { digest, setDigest } = usePrimitives();

  return (
    <Page
      title="Checkbox"
      lede="A single boolean choice with a label and a description attached."
    >
      <div class="max-w-md">
        <Checkbox
          label="Include weekly digest"
          description="Send a compact summary every Monday."
          checked={digest()}
          onChange={(event) => setDigest(event.currentTarget.checked)}
        />
      </div>
    </Page>
  );
}

export function SwitchPreview() {
  const { live, setLive } = usePrimitives();

  return (
    <Page
      title="Switch"
      lede="A setting that takes effect immediately, with its purpose stated inline."
    >
      <div class="max-w-md">
        <Switch
          label="Live notifications"
          description="Show new activity as it arrives."
          checked={live()}
          onChange={(event) => setLive(event.currentTarget.checked)}
        />
      </div>
    </Page>
  );
}

export function RadioPreview() {
  const { invite, setInvite } = usePrimitives();

  return (
    <Page
      title="Radio"
      lede="One choice from a small set, with each option carrying its own description."
    >
      <fieldset class="grid max-w-md gap-2">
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
    </Page>
  );
}

export function NumberInputPreview() {
  const { replicas, setReplicas } = usePrimitives();

  return (
    <Page
      title="Number input"
      lede="Steps clamp to min and max; arrow keys and Enter commit the typed value."
    >
      <div class="max-w-md">
        <NumberInput
          label="Replicas"
          value={replicas()}
          min={1}
          max={8}
          unit="pods"
          hint="Each replica handles the same queue."
          onChange={setReplicas}
        />
      </div>
    </Page>
  );
}

export function SliderPreview() {
  const { threshold, setThreshold } = usePrimitives();

  return (
    <Page
      title="Slider"
      lede="Value and fill stay in step, and the number is announced as text."
    >
      <div class="max-w-md">
        <Slider
          label="Retry threshold"
          value={threshold()}
          min={0}
          max={100}
          step={5}
          format={(value) => `${value}%`}
          hint="A step above this share of failures is retried."
          onChange={setThreshold}
        />
      </div>
    </Page>
  );
}

export function TagInputPreview() {
  const { tags, setTags } = usePrimitives();

  return (
    <Page
      title="Tag input"
      lede="Enter or comma adds a tag; Backspace on an empty field removes the last one."
    >
      <div class="max-w-md">
        <TagInput
          label="Run labels"
          values={tags()}
          hint="Labels group runs in the list. Press Enter or comma to add."
          validate={(value) => (tags().includes(value) ? "That label is already added." : undefined)}
          onAdd={(value) => setTags((current) => [...current, value])}
          onRemove={(value) => setTags((current) => current.filter((entry) => entry !== value))}
        />
      </div>
    </Page>
  );
}

export function ToggleGroupPreview() {
  const { columns, setColumns } = usePrimitives();

  return (
    <Page
      title="Toggle group"
      lede="Several options can stay on at once; arrow keys move between them."
    >
      <div class="flex flex-wrap items-center gap-3">
        <ToggleGroup
          label="Visible columns"
          values={columns()}
          options={[
            { value: "density", label: "Density" },
            { value: "owner", label: "Owner" },
            { value: "cost", label: "Cost" },
          ]}
          onChange={setColumns}
        />
        <span class="text-sm text-muted" aria-live="polite">
          {columns().length > 0 ? `Columns: ${columns().join(", ")}.` : "No extra columns."}
        </span>
      </div>
    </Page>
  );
}

export function FormExamplePreview() {
  const {
    email,
    setEmail,
    digest,
    setDigest,
    live,
    setLive,
    note,
    setNote,
    region,
    setRegion,
    invite,
    setInvite,
    saved,
    emailError,
    save,
  } = usePrimitives();

  return (
    <Page
      title="Form example"
      lede="The field primitives working together in one live form. Values stay in sync with their individual previews."
    >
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
            maxlength={160}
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
    </Page>
  );
}
