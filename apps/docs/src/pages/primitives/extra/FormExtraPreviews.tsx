import { createSignal, For } from "solid-js";
import { Bold, Search } from "@lucide/solid";
import { Page } from "../../../components/docs/Doc";
import { Button } from "../../../components/ui/button/Button";
import { ButtonGroup } from "../../../components/ui/button-group/ButtonGroup";
import { Calendar } from "../../../components/ui/calendar/Calendar";
import { RangeCalendar } from "../../../components/ui/range-calendar/RangeCalendar";
import { Combobox } from "../../../components/ui/combobox/Combobox";
import { DatePicker } from "../../../components/ui/date-picker/DatePicker";
import { Field } from "../../../components/ui/field/Field";
import { InputGroup } from "../../../components/ui/input-group/InputGroup";
import { InputOtp } from "../../../components/ui/input-otp/InputOtp";
import { Label } from "../../../components/ui/label/Label";
import { Toggle } from "../../../components/ui/toggle/Toggle";

const formatDate = (date: Date) =>
  date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export function LabelPreview() {
  const [name, setName] = createSignal("");

  return (
    <Page
      title="Label"
      lede="A visible label bound to a control, with an optional required marker."
    >
      <div class="grid max-w-sm gap-1.5">
        <Label for="label-preview-name" required>
          Workspace name
        </Label>
        <input
          id="label-preview-name"
          value={name()}
          placeholder="Acme"
          class="ds-ring-inside h-9 min-w-0 rounded-md border border-control-border bg-surface px-3 text-base text-ink placeholder:text-placeholder"
          onInput={(event) => setName(event.currentTarget.value)}
        />
        <p class="text-sm text-muted">
          {name() ? `Saved as “${name()}”.` : "The label and input share one id."}
        </p>
      </div>
    </Page>
  );
}

export function InputGroupPreview() {
  const [query, setQuery] = createSignal("");

  return (
    <Page
      title="Input group"
      lede="Prefix and suffix addons share a single border with a native input."
    >
      <div class="grid max-w-sm gap-4">
        <div class="grid gap-1.5">
          <Label for="input-group-site">Website</Label>
          <InputGroup id="input-group-site" start="https://" placeholder="example.com" />
        </div>
        <div class="grid gap-1.5">
          <Label for="input-group-search">Search runs</Label>
          <InputGroup
            id="input-group-search"
            start={<Search size={13} aria-hidden="true" />}
            placeholder="Filter by name"
            value={query()}
            onInput={(event) => setQuery(event.currentTarget.value)}
            end={
              query() ? (
                <button
                  type="button"
                  class="ds-ring cursor-pointer rounded-sm px-1 text-sm text-muted hover:text-ink"
                  onClick={() => setQuery("")}
                >
                  Clear
                </button>
              ) : undefined
            }
          />
          <p class="text-sm text-muted">
            {query() ? `Filtering for “${query()}”.` : "No filter applied."}
          </p>
        </div>
      </div>
    </Page>
  );
}

export function InputOtpPreview() {
  const [code, setCode] = createSignal("");

  return (
    <Page
      title="Input OTP"
      lede="Six single-character slots that accept typing, paste, and arrow-key navigation."
    >
      <div class="grid max-w-sm gap-3">
        <InputOtp value={code()} onChange={setCode} length={6} label="Verification code" />
        <p class="text-sm text-muted" aria-live="polite">
          {code() ? `Entered ${code()}.` : "Paste or type the six-character code."}
        </p>
      </div>
    </Page>
  );
}

export function ComboboxPreview() {
  const teams = [
    { value: "design", label: "Design" },
    { value: "engineering", label: "Engineering" },
    { value: "marketing", label: "Marketing" },
    { value: "support", label: "Support" },
  ];
  const [team, setTeam] = createSignal<string | null>("engineering");

  return (
    <Page
      title="Combobox"
      lede="A text input filters a listbox; arrow keys, Enter, and Escape work without leaving the field."
    >
      <div class="grid max-w-sm gap-3">
        <Combobox
          label="Team"
          placeholder="Search teams"
          options={teams}
          value={team()}
          onChange={setTeam}
          emptyMessage="No team matches that search."
        />
        <p class="text-sm text-muted" aria-live="polite">
          Selected: {teams.find((option) => option.value === team())?.label ?? "none"}
        </p>
      </div>
    </Page>
  );
}

export function TogglePreview() {
  const [bold, setBold] = createSignal(false);

  return (
    <Page
      title="Toggle"
      lede="A native button that reports its state with aria-pressed."
    >
      <div class="flex max-w-sm flex-wrap items-center gap-3">
        <Toggle pressed={bold()} onPressedChange={setBold} size="sm">
          <Bold size={13} aria-hidden="true" />
          Bold
        </Toggle>
        <p class="text-sm text-muted" aria-live="polite">
          Bold is {bold() ? "on" : "off"}.
        </p>
      </div>
    </Page>
  );
}

export function ButtonGroupPreview() {
  const ranges = [
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
  ];
  const [range, setRange] = createSignal("week");

  return (
    <Page
      title="Button group"
      lede="Direct button children share hairlines and wrap as a unit on narrow screens."
    >
      <div class="grid gap-3">
        <ButtonGroup label="Chart range" class="justify-start">
          <For each={ranges}>
            {(option) => (
              <Button
                variant={range() === option.value ? "primary" : "secondary"}
                size="sm"
                aria-pressed={(range() === option.value ? "true" : "false")}
                onClick={() => setRange(option.value)}
              >
                {option.label}
              </Button>
            )}
          </For>
        </ButtonGroup>
        <p class="text-sm text-muted">Showing the {range()} view.</p>
      </div>
    </Page>
  );
}

export function CalendarPreview() {
  const [date, setDate] = createSignal<Date | null>(null);

  return (
    <Page
      title="Calendar"
      lede="A month grid with real date math, page controls, and keyboard navigation."
    >
      <div class="max-w-xs">
        <Calendar value={date()} onChange={setDate} label="Delivery date" />
        <p class="mt-3 text-sm text-muted" aria-live="polite">
          {date() ? `Selected ${formatDate(date() as Date)}.` : "No date selected."}
        </p>
      </div>
    </Page>
  );
}

export function RangeCalendarPreview() {
  const [range, setRange] = createSignal<{ from: Date | null; to: Date | null }>({
    from: null,
    to: null,
  });

  return (
    <Page
      title="Range calendar"
      lede="Two months side by side with native month and year selects. Click a start day, then an end day; days in between are highlighted."
    >
      <div class="max-w-2xl">
        <RangeCalendar value={range()} onChange={setRange} label="Trip dates" />
        <p class="mt-3 text-sm text-muted" aria-live="polite">
          {range().from && range().to
            ? `${formatDate(range().from as Date)} to ${formatDate(range().to as Date)}.`
            : range().from
              ? `Starts ${formatDate(range().from as Date)}; pick an end day.`
              : "No dates picked yet."}
        </p>
      </div>
    </Page>
  );
}

export function DatePickerPreview() {
  const [date, setDate] = createSignal<Date | null>(null);

  return (
    <Page
      title="Date picker"
      lede="A trigger button opens a calendar panel and shows the formatted selection."
    >
      <div class="grid max-w-xs gap-3">
        <DatePicker
          label="Start date"
          placeholder="Pick a start date"
          value={date()}
          onChange={setDate}
        />
        <p class="text-sm text-muted" aria-live="polite">
          {date() ? `Starts ${formatDate(date() as Date)}.` : "No start date selected."}
        </p>
      </div>
    </Page>
  );
}

export function FieldPreview() {
  const [name, setName] = createSignal("");
  const error = () =>
    name().length > 0 && name().length < 3 ? "Use at least three characters." : undefined;

  return (
    <Page
      title="Field"
      lede="A generic field wrapper that wires a label, description, and error to any control."
    >
      <div class="max-w-sm">
        <Field
          label="Workspace name"
          description="Shown to everyone in the workspace."
          error={error()}
          required
        >
          {(control) => (
            <input
              {...control}
              value={name()}
              placeholder="Acme"
              class={`ds-ring-inside h-9 min-w-0 rounded-md border bg-surface px-3 text-base text-ink placeholder:text-placeholder ${error() ? "border-danger" : "border-control-border"}`}
              onInput={(event) => setName(event.currentTarget.value)}
            />
          )}
        </Field>
      </div>
    </Page>
  );
}
