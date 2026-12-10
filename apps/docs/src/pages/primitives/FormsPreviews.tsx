import { createSignal, For } from "solid-js";
import { Page } from "../../components/docs/Doc";
import {
  Button,
  Card,
  Checkbox,
  ColorPicker,
  ColorPickerPanel,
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
} from "@nearui/solid/ui";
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
  const [topics, setTopics] = createSignal<string[]>(["mentions"]);
  const [termsOk, setTermsOk] = createSignal(false);
  const [showError, setShowError] = createSignal(false);
  const all = ["mentions", "approvals", "summary"];

  const toggleTopic = (id: string, checked: boolean) =>
    setTopics((p) => (checked ? [...p, id] : p.filter((x) => x !== id)));
  const toggleAll = () =>
    setTopics(topics().length === all.length ? [] : all);

  return (
    <Page
      title="Checkbox"
      lede="A label and second line, a some-of-them state for Select all, an error, and a card row. The check draws itself."
    >
      <div class="grid max-w-md gap-6">
        <Checkbox
          label="Include weekly digest"
          description="Send a compact summary every Monday."
          checked={digest()}
          onChange={(event) => setDigest(event.currentTarget.checked)}
        />
        <fieldset class="grid gap-2">
          <legend class="mb-1 text-base font-medium text-ink">Email me about</legend>
          <Checkbox
            label="Everything"
            checked={topics().length === all.length}
            indeterminate={topics().length > 0 && topics().length < all.length}
            onChange={toggleAll}
          />
          <For each={all}>
            {(id) => (
              <Checkbox
                label={id}
                checked={topics().includes(id)}
                onChange={(event) => toggleTopic(id, event.currentTarget.checked)}
              />
            )}
          </For>
        </fieldset>
        <div class="grid gap-3">
          <label class="flex items-center gap-2 text-base text-ink">
            <input
              type="checkbox"
              checked={showError()}
              onChange={(event) => setShowError(event.currentTarget.checked)}
              class="ds-ring h-4 w-4 accent-(--aui-primary)"
            />
            Show error state
          </label>
          <Checkbox
            label="Agree to the terms"
            checked={termsOk()}
            onChange={(event) => setTermsOk(event.currentTarget.checked)}
            error={showError() && !termsOk() ? "You must agree before continuing." : undefined}
          />
        </div>
        <div class="grid gap-2">
          <Checkbox
            variant="card"
            label="Weekly digest"
            description="A compact summary every Monday."
            checked={digest()}
            onChange={(event) => setDigest(event.currentTarget.checked)}
          />
          <Checkbox
            variant="card"
            label="Product news"
            description="Occasional updates, no more than monthly."
            checked={false}
            disabled
          />
        </div>
      </div>
    </Page>
  );
}

const COLOR_PRESETS = [
  { value: "#0190fe", label: "Blue" },
  { value: "#13b3a0", label: "Teal" },
  { value: "#e8b000", label: "Amber" },
  { value: "#a651f0", label: "Purple" },
  { value: "#f04438", label: "Red" },
  { value: "#5fc88a", label: "Green" },
];

export function ColorPickerPreview() {
  const [color, setColor] = createSignal("#0190fe");
  const [panelColor, setPanelColor] = createSignal("#13b3a0");
  const [alphaColor, setAlphaColor] = createSignal("#a651f0cc");
  const [saved, setSaved] = createSignal("");

  return (
    <Page
      title="Color picker"
      lede="A swatch button that opens a color card: saturation and brightness, hue and optional opacity, a hex field that also reads rgb(), and named presets."
    >
      <div class="grid max-w-md gap-8">
        <div class="flex flex-wrap items-center gap-3">
          <ColorPicker
            label="Agent color"
            value={color()}
            onValueChange={setColor}
            onOpenChange={(open) => !open && setSaved(color())}
            presets={COLOR_PRESETS}
            align="end"
          />
          <ColorPicker label="Swatch only" value={color()} onValueChange={setColor} showValue={false} />
          <ColorPicker label="Small" value={color()} onValueChange={setColor} size="sm" />
        </div>
        <p class="text-sm text-muted" role="status">
          {saved() ? `Saved on close: ${saved()}` : "Close the agent color card to see the saved value."}
        </p>
        <div>
          <p class="mb-2 text-base font-medium text-ink">With opacity</p>
          <ColorPicker label="Highlight" value={alphaColor()} onValueChange={setAlphaColor} alpha presets={COLOR_PRESETS} />
        </div>
        <div>
          <p class="mb-2 text-base font-medium text-ink">Panel in a form</p>
          <ColorPickerPanel value={panelColor()} onValueChange={setPanelColor} presets={COLOR_PRESETS} />
        </div>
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
  const [successLevel, setSuccessLevel] = createSignal(70);
  const [warningLevel, setWarningLevel] = createSignal(40);
  const [dangerLevel, setDangerLevel] = createSignal(25);
  const [infoLevel, setInfoLevel] = createSignal(55);

  return (
    <Page
      title="Slider"
      lede="Value and fill stay in step, and the number is announced as text. Variant sets the fill colour; thumb sets how the thumb is painted."
    >
      <div class="grid max-w-md gap-5">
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
        <Slider
          label="Success level"
          variant="success"
          thumb="filled"
          value={successLevel()}
          min={0}
          max={100}
          format={(value) => `${value}%`}
          hint="Filled thumb in the success fill."
          onChange={setSuccessLevel}
        />
        <Slider
          label="Warning level"
          variant="warning"
          thumb="ring"
          value={warningLevel()}
          min={0}
          max={100}
          format={(value) => `${value}%`}
          hint="Ring thumb: hover or tab to the slider to see the outline."
          onChange={setWarningLevel}
        />
        <Slider
          label="Danger level"
          variant="danger"
          value={dangerLevel()}
          min={0}
          max={100}
          format={(value) => `${value}%`}
          hint="Danger fill with the default thumb."
          onChange={setDangerLevel}
        />
        <Slider
          label="Info level"
          variant="info"
          thumb="filled"
          value={infoLevel()}
          min={0}
          max={100}
          format={(value) => `${value}%`}
          hint="Info fill with a filled thumb."
          onChange={setInfoLevel}
        />
        <Slider
          label="Disabled level"
          variant="success"
          thumb="filled"
          value={50}
          disabled
          hint="Disabled sliders keep the fill but lose thumb emphasis."
          onChange={() => undefined}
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
