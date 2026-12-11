import type { Component } from "solid-js";
import { ButtonPreview, IconButtonPreview } from "./primitives/ActionsPreviews";
import {
  AccordionPreview,
  AvatarPreview,
  CardPreview,
  ScrollAreaPreview,
  SeparatorPreview,
} from "./primitives/ContentPreviews";
import { CollapsiblePreview, LinkPreview } from "./primitives/StandalonePreviews";
import {
  AlertPreview,
  BadgePreview,
  EmptyStatePreview,
  ProgressPreview,
  RatingPreview,
  SkeletonPreview,
  SpinnerPreview,
  ToastPreview,
} from "./primitives/FeedbackPreviews";
import {
  CheckboxPreview,
  ColorPickerPreview,
  FormFieldPreview,
  FormExamplePreview,
  NumberInputPreview,
  RadioPreview,
  SelectPreview,
  SliderPreview,
  SwitchPreview,
  TagInputPreview,
  TextAreaPreview,
  TextFieldPreview,
  ToggleGroupPreview,
} from "./primitives/FormsPreviews";
import {
  BreadcrumbPreview,
  KbdPreview,
  PaginationPreview,
  SegmentedControlPreview,
  TabsPreview,
} from "./primitives/NavigationPreviews";
import {
  DialogPreview,
  DropdownMenuPreview,
  PopoverPreview,
  TooltipPreview,
} from "./primitives/OverlaysPreviews";
import {
  AlertDialogPreview,
  CommandPreview,
  ContextMenuPreview,
  DirectionPreview,
  DrawerPreview,
  HoverCardPreview,
  MenubarPreview,
  NavigationMenuPreview,
  SheetPreview,
} from "./primitives/extra/OverlayPreviews";
import {
  ButtonGroupPreview,
  CalendarPreview,
  RangeCalendarPreview,
  ComboboxPreview,
  DatePickerPreview,
  FieldPreview,
  InputGroupPreview,
  InputOtpPreview,
  LabelPreview,
  TogglePreview,
} from "./primitives/extra/FormExtraPreviews";
import {
  AspectRatioPreview,
  CarouselPreview,
  ChartPreview,
  DataTablePreview,
  ItemPreview,
  ResizablePreview,
  TablePreview,
  TypographyPreview,
} from "./primitives/extra/DataPreviews";
import {
  AttachmentPreview,
  BubblePreview,
  MarkerPreview,
  MessagePreview,
  MessageScrollerPreview,
  QuestionnairePreview,
  SidebarPreview,
  TracePreview,
} from "./primitives/extra/ChatPreviews";
import { AppHeaderPreview, AppFooterPreview, ScreenPreview } from "./primitives/LayoutPreviews";

export type PrimitiveId =
  | "button"
  | "icon-button"
  | "form-field"
  | "text-field"
  | "text-area"
  | "select"
  | "checkbox"
  | "color-picker"
  | "switch"
  | "radio"
  | "number-input"
  | "slider"
  | "tag-input"
  | "toggle-group"
  | "form-example"
  | "label"
  | "input-group"
  | "input-otp"
  | "combobox"
  | "toggle"
  | "button-group"
  | "calendar"
  | "range-calendar"
  | "date-picker"
  | "field"
  | "badge"
  | "rating"
  | "spinner"
  | "skeleton"
  | "progress"
  | "alert"
  | "toast"
  | "empty-state"
  | "segmented-control"
  | "tabs"
  | "breadcrumb"
  | "pagination"
  | "avatar"
  | "card"
  | "separator"
  | "kbd"
  | "accordion"
  | "table"
  | "data-table"
  | "chart"
  | "aspect-ratio"
  | "resizable"
  | "carousel"
  | "item"
  | "typography"
  | "message"
  | "bubble"
  | "message-scroller"
  | "attachment"
  | "marker"
  | "trace"
  | "questionnaire"
  | "sidebar"
  | "app-header"
  | "app-footer"
  | "screen"
  | "dialog"
  | "alert-dialog"
  | "sheet"
  | "drawer"
  | "dropdown-menu"
  | "context-menu"
  | "menubar"
  | "navigation-menu"
  | "command"
  | "tooltip"
  | "popover"
  | "hover-card"
  | "collapsible"
  | "link"
  | "scroll-area"
  | "direction";

export type PrimitiveNavItem = { id: PrimitiveId; label: string; view: Component; code: string };
export type PrimitiveGroup = { group: string; preview: true; items: PrimitiveNavItem[] };

export const primitiveNav: PrimitiveGroup[] = [
  {
    group: "Actions",
    preview: true,
    items: [
      {
        id: "button",
        label: "Button",
        view: ButtonPreview,
        code: `import { Button } from "@nearui/solid/ui";

<Button onClick={save}>Save changes</Button>
<Button variant="secondary" size="sm">Preview</Button>
<Button variant="danger">Delete</Button>
<Button loading>Saving</Button>`,
      },
      {
        id: "icon-button",
        label: "Icon button",
        view: IconButtonPreview,
        code: `import { Plus } from "@lucide/solid";
import { IconButton } from "@nearui/solid/ui";

<IconButton label="Add member" variant="outline">
  <Plus size={16} aria-hidden="true" />
</IconButton>`,
      },
      {
        id: "link",
        label: "Link",
        view: LinkPreview,
        code: `import { Link } from "@nearui/solid/ui";

<Link href="/runs">View runs</Link>
<Link href="/settings" variant="muted" underline="always">Settings</Link>
<Link href="https://example.com" external>External resource</Link>`,
      },
    ],
  },
  {
    group: "Forms",
    preview: true,
    items: [
      {
        id: "form-field",
        label: "Form field",
        view: FormFieldPreview,
        code: `import { FormField } from "@nearui/solid/ui";

<FormField label="Workspace name" hint="Shown to members." required>
  {(control) => <input {...control} />}
</FormField>`,
      },
      { id: "text-field",
        label: "Text field",
        view: TextFieldPreview,
        code: `import { createSignal } from "solid-js";
import { TextField } from "@nearui/solid/ui";

const [email, setEmail] = createSignal("");

<TextField
  label="Notification email"
  type="email"
  value={email()}
  onInput={(event) => setEmail(event.currentTarget.value)}
  error={email() && !email().includes("@") ? "Enter an address with an @" : undefined}
  hint="Used only for workspace alerts."
/>`,
      },
      { id: "text-area",
        label: "Text area",
        view: TextAreaPreview,
        code: `import { createSignal } from "solid-js";
import { TextArea } from "@nearui/solid/ui";

const [note, setNote] = createSignal("");

<TextArea
  label="Run description"
  value={note()}
  maxLength={160}
  hint="Shown in the run list."
  onInput={(event) => setNote(event.currentTarget.value)}
/>`,
      },
      { id: "select",
        label: "Select",
        view: SelectPreview,
        code: `import { For, createSignal } from "solid-js";
import { Select } from "@nearui/solid/ui";

const [region, setRegion] = createSignal("eu-west");

<Select
  label="Data region"
  value={region()}
  onChange={(event) => setRegion(event.currentTarget.value)}
>
  <For each={["eu-west", "us-east", "ap-south"]}>
    {(value) => <option value={value}>{value}</option>}
  </For>
</Select>`,
      },
      { id: "checkbox",
        label: "Checkbox",
        view: CheckboxPreview,
        code: `import { createSignal } from "solid-js";
import { For } from "solid-js";
import { Checkbox } from "@nearui/solid/ui";

const [digest, setDigest] = createSignal(true);
const [topics, setTopics] = createSignal<string[]>(["mentions"]);
const all = ["mentions", "approvals", "summary"];

<Checkbox
  label="Include weekly digest"
  description="Send a compact summary every Monday."
  checked={digest()}
  onChange={(event) => setDigest(event.currentTarget.checked)}
/>
<Checkbox
  label="Everything"
  checked={topics().length === all.length}
  indeterminate={topics().length > 0 && topics().length < all.length}
  onChange={() => setTopics(topics().length === all.length ? [] : all)}
/>
<Checkbox
  label="Agree to the terms"
  error={!agreed() ? "You must agree before continuing." : undefined}
/>
<Checkbox variant="card" label="Weekly digest" description="A compact summary every Monday." />`,
      },
      { id: "color-picker",
        label: "Color picker",
        view: ColorPickerPreview,
        code: `import { createSignal } from "solid-js";
import { ColorPicker, ColorPickerPanel } from "@nearui/solid/ui";

const [color, setColor] = createSignal("#0190fe");

<ColorPicker
  label="Agent color"
  value={color()}
  onValueChange={setColor}
  presets={[{ value: "#0190fe", label: "Blue" }, { value: "#13b3a0", label: "Teal" }]}
  align="end"
/>
<ColorPickerPanel value={color()} onValueChange={setColor} alpha />`,
      },
      { id: "switch",
        label: "Switch",
        view: SwitchPreview,
        code: `import { createSignal } from "solid-js";
import { Switch } from "@nearui/solid/ui";

const [live, setLive] = createSignal(false);

<Switch
  label="Live notifications"
  description="Show new activity as it arrives."
  checked={live()}
  onChange={(event) => setLive(event.currentTarget.checked)}
/>`,
      },
      { id: "radio",
        label: "Radio",
        view: RadioPreview,
        code: `import { createSignal } from "solid-js";
import { Radio } from "@nearui/solid/ui";

const [invite, setInvite] = createSignal("admins");

<Radio
  name="invite"
  value="admins"
  label="Admins only"
  checked={invite() === "admins"}
  onChange={() => setInvite("admins")}
/>
<Radio
  name="invite"
  value="everyone"
  label="Everyone"
  checked={invite() === "everyone"}
  onChange={() => setInvite("everyone")}
/>`,
      },
      { id: "number-input",
        label: "Number input",
        view: NumberInputPreview,
        code: `import { createSignal } from "solid-js";
import { NumberInput } from "@nearui/solid/ui";

const [replicas, setReplicas] = createSignal(2);

<NumberInput
  label="Replicas"
  value={replicas()}
  min={1}
  max={8}
  unit="pods"
  onChange={setReplicas}
/>`,
      },
      { id: "slider",
        label: "Slider",
        view: SliderPreview,
        code: `import { createSignal } from "solid-js";
import { Slider } from "@nearui/solid/ui";

const [threshold, setThreshold] = createSignal(65);

<Slider
  label="Retry threshold"
  value={threshold()}
  min={0}
  max={100}
  step={5}
  format={(value) => value + "%"}
  onChange={setThreshold}
/>`,
      },
      { id: "tag-input",
        label: "Tag input",
        view: TagInputPreview,
        code: `import { createSignal } from "solid-js";
import { TagInput } from "@nearui/solid/ui";

const [tags, setTags] = createSignal(["billing"]);

<TagInput
  label="Run labels"
  values={tags()}
  onAdd={(value) => setTags([...tags(), value])}
  onRemove={(value) => setTags(tags().filter((tag) => tag !== value))}
/>`,
      },
      { id: "toggle-group",
        label: "Toggle group",
        view: ToggleGroupPreview,
        code: `import { createSignal } from "solid-js";
import { ToggleGroup } from "@nearui/solid/ui";

const [columns, setColumns] = createSignal(["density"]);

<ToggleGroup
  label="Visible columns"
  values={columns()}
  options={[
    { value: "density", label: "Density" },
    { value: "owner", label: "Owner" },
    { value: "cost", label: "Cost" },
  ]}
  onChange={setColumns}
/>`,
      },
      {
        id: "form-example",
        label: "Form example",
        view: FormExamplePreview,
        code: `import { Card, Checkbox, Switch, TextField, Button } from "@nearui/solid/ui";

<Card title="Workspace settings" description="Alerts and delivery.">
  <TextField label="Notification email" type="email" value={email()} onInput={onEmail} />
  <Checkbox label="Weekly digest" checked={digest()} onChange={onDigest} />
  <Switch label="Live notifications" checked={live()} onChange={onLive} />
  <Button onClick={save}>Save settings</Button>
</Card>`,
      },
      {
        id: "label",
        label: "Label",
        view: LabelPreview,
        code: `import { Label } from "@nearui/solid/ui";

<Label for="workspace-name">Workspace name</Label>
<input id="workspace-name" />`,
      },
      {
        id: "field",
        label: "Field",
        view: FieldPreview,
        code: `import { Field } from "@nearui/solid/ui";

<Field label="Workspace name" description="Shown to members." required>
  {(control) => <input {...control} />}
</Field>`,
      },
      {
        id: "input-group",
        label: "Input group",
        view: InputGroupPreview,
        code: `import { InputGroup } from "@nearui/solid/ui";

<InputGroup start="https://" end=".nearui.dev" aria-label="Site address" />`,
      },
      {
        id: "input-otp",
        label: "Input OTP",
        view: InputOtpPreview,
        code: `import { InputOtp } from "@nearui/solid/ui";

<InputOtp label="Verification code" length={6} onComplete={verify} />`,
      },
      {
        id: "combobox",
        label: "Combobox",
        view: ComboboxPreview,
        code: `import { Combobox } from "@nearui/solid/ui";

<Combobox
  label="Data region"
  options={[
    { value: "eu-west", label: "eu-west" },
    { value: "us-east", label: "us-east" },
  ]}
  onChange={setRegion}
/>`,
      },
      {
        id: "toggle",
        label: "Toggle",
        view: TogglePreview,
        code: `import { Toggle } from "@nearui/solid/ui";

<Toggle pressed={pressed()} onPressedChange={setPressed}>Wrap lines</Toggle>`,
      },
      {
        id: "button-group",
        label: "Button group",
        view: ButtonGroupPreview,
        code: `import { Button, ButtonGroup } from "@nearui/solid/ui";

<ButtonGroup label="Run actions">
  <Button variant="secondary">Retry</Button>
  <Button variant="secondary">Duplicate</Button>
</ButtonGroup>`,
      },
      {
        id: "calendar",
        label: "Calendar",
        view: CalendarPreview,
        code: `import { Calendar } from "@nearui/solid/ui";

<Calendar label="Start date" value={date()} onChange={setDate} />`,
      },
      {
        id: "range-calendar",
        label: "Range calendar",
        view: RangeCalendarPreview,
        code: `import { RangeCalendar } from "@nearui/solid/ui";

<RangeCalendar label="Trip dates" value={range()} onChange={setRange} />`,
      },
      {
        id: "date-picker",
        label: "Date picker",
        view: DatePickerPreview,
        code: `import { DatePicker } from "@nearui/solid/ui";

<DatePicker label="Start date" value={date()} onChange={setDate} />`,
      },
    ],
  },
  {
    group: "Feedback",
    preview: true,
    items: [
      {
        id: "badge",
        label: "Badge",
        view: BadgePreview,
        code: `import { Badge } from "@nearui/solid/ui";

<Badge tone="success" dot>Connected</Badge>
<Badge tone="warning">Needs attention</Badge>`,
      },
      { id: "rating",
        label: "Rating",
        view: RatingPreview,
        code: `import { createSignal } from "solid-js";
import { Rating } from "@nearui/solid/ui";

const [value, setValue] = createSignal(0);

<Rating label="Run quality" value={value()} onChange={setValue} />`,
      },
      {
        id: "spinner",
        label: "Spinner",
        view: SpinnerPreview,
        code: `import { Spinner } from "@nearui/solid/ui";

<Spinner label="Loading runs" />
<Spinner size="lg" />`,
      },
      {
        id: "skeleton",
        label: "Skeleton",
        view: SkeletonPreview,
        code: `import { Skeleton } from "@nearui/solid/ui";

<Skeleton lines={3} />`,
      },
      {
        id: "progress",
        label: "Progress",
        view: ProgressPreview,
        code: `import { Progress } from "@nearui/solid/ui";

<Progress label="Upload progress" value={60} hint="60% of the archive sent" />`,
      },
      {
        id: "alert",
        label: "Alert",
        view: AlertPreview,
        code: `import { Alert, Button } from "@nearui/solid/ui";

<Alert tone="warning" title="Invite link expires tomorrow">
  Rotate the link to keep access.
</Alert>

<Alert
  tone="danger"
  title="Billing address missing"
  action={<Button size="sm">Add address</Button>}
>
  Runs stop once the trial ends.
</Alert>`,
      },
      {
        id: "toast",
        label: "Toast",
        view: ToastPreview,
        code: `import { Toaster, pushToast } from "@nearui/solid/ui";

pushToast({
  title: "Run queued",
  description: "It starts once a worker is free.",
  tone: "success",
  duration: 6000,
  action: { label: "Undo", onSelect: undo },
});

// Mount once near the app root.
<Toaster />`,
      },
      {
        id: "empty-state",
        label: "Empty state",
        view: EmptyStatePreview,
        code: `import { EmptyState, Button } from "@nearui/solid/ui";

<EmptyState
  framed
  title="No runs yet"
  description="Start a run to see its steps, tool calls and cost here."
  action={<Button size="sm">Start a run</Button>}
/>`,
      },
    ],
  },
  { group: "Disclosure",
    preview: true,
    items: [
      {
        id: "collapsible",
        label: "Collapsible",
        view: CollapsiblePreview,
        code: `import { createSignal } from "solid-js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@nearui/solid/ui";

const [open, setOpen] = createSignal(false);

<Collapsible open={open()} onOpenChange={setOpen}>
  <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
  <CollapsibleContent>Additional settings go here.</CollapsibleContent>
</Collapsible>`,
      },
    ],
  },
  { group: "Navigation",
    preview: true,
    items: [
      {
        id: "segmented-control",
        label: "Segmented control",
        view: SegmentedControlPreview,
        code: `import { createSignal } from "solid-js";
import { SegmentedControl } from "@nearui/solid/ui";

const [view, setView] = createSignal("list");

<SegmentedControl
  label="Result view"
  value={view()}
  options={[
    { value: "list", label: "List" },
    { value: "board", label: "Board" },
    { value: "timeline", label: "Timeline" },
  ]}
  onChange={setView}
/>`,
      },
      {
        id: "tabs",
        label: "Tabs",
        view: TabsPreview,
        code: `import { Tabs } from "@nearui/solid/ui";

<Tabs
  label="Workspace details"
  items={[
    { id: "members", label: "Members", content: <p>Three teams share this workspace.</p> },
    { id: "runs", label: "Runs", content: <p>Every run keeps its own step log.</p> },
  ]}
/>`,
      },
      {
        id: "breadcrumb",
        label: "Breadcrumb",
        view: BreadcrumbPreview,
        code: `import { Breadcrumb } from "@nearui/solid/ui";

<Breadcrumb
  items={[
    { label: "Components", href: "/docs/components/button" },
    { label: "Button" },
  ]}
/>`,
      },
      { id: "pagination",
        label: "Pagination",
        view: PaginationPreview,
        code: `import { createSignal } from "solid-js";
import { Pagination } from "@nearui/solid/ui";

const [page, setPage] = createSignal(1);

<Pagination page={page()} pageCount={12} onChange={setPage} />`,
      },
    ],
  },
  {
    group: "Content",
    preview: true,
    items: [
      {
        id: "avatar",
        label: "Avatar",
        view: AvatarPreview,
        code: `import { Avatar } from "@nearui/solid/ui";

<Avatar name="Platform Team" size="md" status="online" />
<Avatar name="Support Team" size="lg" status="busy" />`,
      },
      {
        id: "card",
        label: "Card",
        view: CardPreview,
        code: `import { Card } from "@nearui/solid/ui";

<Card
  title="With a footer"
  description="A compact content boundary."
  footer={<span class="text-sm text-muted">Footer slot</span>}
>
  <p class="text-base text-muted">Body content.</p>
</Card>`,
      },
      {
        id: "separator",
        label: "Separator",
        view: SeparatorPreview,
        code: `import { Separator } from "@nearui/solid/ui";

<Separator />
<Separator label="or" />`,
      },
      {
        id: "kbd",
        label: "Kbd",
        view: KbdPreview,
        code: `import { Kbd } from "@nearui/solid/ui";

<span class="inline-flex items-center gap-1">
  <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> open search
</span>`,
      },
      {
        id: "accordion",
        label: "Accordion",
        view: AccordionPreview,
        code: `import { Accordion } from "@nearui/solid/ui";

<Accordion
  defaultOpen={["runs"]}
  items={[
    { id: "runs", title: "How a run is recorded", content: "Every step, tool call and its time." },
    { id: "access", title: "Who can read a run", content: "Workspace members can read runs." },
  ]}
/>`,
      },
      {
        id: "scroll-area",
        label: "Scroll area",
        view: ScrollAreaPreview,
        code: `import { ScrollArea } from "@nearui/solid/ui";

<ScrollArea class="h-48" ariaLabel="Example run steps">
  <ul><li>Example step</li></ul>
</ScrollArea>`,
      },
      {
        id: "table",
        label: "Table",
        view: TablePreview,
        code: `import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@nearui/solid/ui";

<Table label="Regions">
  <TableHeader>
    <TableRow><TableHead>Region</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    <TableRow><TableCell>eu-west</TableCell></TableRow>
  </TableBody>
</Table>`,
      },
      {
        id: "data-table",
        label: "Data table",
        view: DataTablePreview,
        code: `import { DataTable } from "@nearui/solid/ui";

<DataTable
  label="Runs"
  rows={rows}
  rowKey={(row) => row.id}
  columns={[
    { id: "name", header: "Name", cell: (row) => row.name, sortValue: (row) => row.name },
  ]}
/>`,
      },
      {
        id: "chart",
        label: "Chart",
        view: ChartPreview,
        code: `import { Chart } from "@nearui/solid/ui";

<Chart
  kind="bar"
  title="Runs per day"
  labels={["Mon", "Tue"]}
  series={[{ label: "Runs", values: [4, 7] }]}
/>`,
      },
      {
        id: "aspect-ratio",
        label: "Aspect ratio",
        view: AspectRatioPreview,
        code: `import { AspectRatio } from "@nearui/solid/ui";

<AspectRatio ratio={16 / 9}>Preview</AspectRatio>`,
      },
      {
        id: "resizable",
        label: "Resizable",
        view: ResizablePreview,
        code: `import { Resizable } from "@nearui/solid/ui";

<Resizable label="Resize panes" start={<p>Start</p>} end={<p>End</p>} />`,
      },
      {
        id: "carousel",
        label: "Carousel",
        view: CarouselPreview,
        code: `import { Carousel } from "@nearui/solid/ui";

<Carousel label="Run views" slides={[{ label: "Steps", content: <p>Steps</p> }]} />`,
      },
      {
        id: "item",
        label: "Item",
        view: ItemPreview,
        code: `import { Item } from "@nearui/solid/ui";

<Item title="Run alpha" description="Ready" />`,
      },
      {
        id: "typography",
        label: "Typography",
        view: TypographyPreview,
        code: `import { Heading, Paragraph } from "@nearui/solid/ui";

<Heading level={2}>Run details</Heading>
<Paragraph tone="muted">Every step keeps its own log.</Paragraph>`,
      },
    ],
  },
  {
    group: "Chat",
    preview: true,
    items: [
      {
        id: "message",
        label: "Message",
        view: MessagePreview,
        code: `import { Message } from "@nearui/solid/ui";

<Message role="assistant" author="Assistant" timestamp="09:41">
  The run finished.
</Message>`,
      },
      {
        id: "bubble",
        label: "Bubble",
        view: BubblePreview,
        code: `import { Bubble } from "@nearui/solid/ui";

<Bubble variant="user">Show me the latest run.</Bubble>`,
      },
      {
        id: "message-scroller",
        label: "Message scroller",
        view: MessageScrollerPreview,
        code: `import { MessageScroller } from "@nearui/solid/ui";

<MessageScroller label="Conversation" class="h-64">
  {messages}
</MessageScroller>`,
      },
      {
        id: "attachment",
        label: "Attachment",
        view: AttachmentPreview,
        code: `import { Attachment } from "@nearui/solid/ui";

<Attachment
  files={[{ id: "log", name: "run-log.txt", size: "12 KB", kind: "document" }]}
  onRemove={remove}
/>`,
      },
      {
        id: "marker",
        label: "Marker",
        view: MarkerPreview,
        code: `import { Marker } from "@nearui/solid/ui";

<Marker label="Source 1: Design tokens" href="/docs/design/colors">1</Marker>`,
      },
      {
        id: "trace",
        label: "Trace",
        view: TracePreview,
        code: `import { Trace } from "@nearui/solid/ui";

<Trace
  title="Run trace"
  steps={[{ id: "plan", label: "Plan", status: "complete", duration: "340 ms" }]}
/>`,
      },
      {
        id: "questionnaire",
        label: "Questionnaire",
        view: QuestionnairePreview,
        code: `import { Questionnaire } from "@nearui/solid/ui";

<Questionnaire
  title="Run options"
  questions={[
    { id: "mode", prompt: "Mode", options: [{ value: "fast", label: "Fast" }] },
  ]}
  onSubmit={submit}
/>`,
      },
    ],
  },
  { group: "App layout",
    preview: true,
    items: [
      {
        id: "sidebar",
        label: "Sidebar",
        view: SidebarPreview,
        code: `import { Sidebar } from "@nearui/solid/ui";

<Sidebar
  label="Sections"
  current="runs"
  groups={[{ label: "Runs", items: [{ id: "runs", label: "Runs", href: "#/runs" }] }]}
/>`,
      },
      {
        id: "app-header",
        label: "App header",
        view: AppHeaderPreview,
        code: `import { AppHeader, Button } from "@nearui/solid/ui";

<AppHeader actions={<Button onClick={edit}>Edit</Button>}>
  Workspace
</AppHeader>`,
      },
      {
        id: "app-footer",
        label: "App footer",
        view: AppFooterPreview,
        code: `import { AppFooter, Button } from "@nearui/solid/ui";

<AppFooter actions={<Button onClick={save}>Save draft</Button>}>
  <span role="status">Unsaved draft</span>
</AppFooter>`,
      },
      {
        id: "screen",
        label: "Screen",
        view: ScreenPreview,
        code: `import { AppHeader, AppFooter, Screen, Sidebar } from "@nearui/solid/ui";

<div class="h-dvh">
  <Screen
    sidebar={<Sidebar groups={groups} current={current()} />}
    header={<AppHeader>Workspace</AppHeader>}
    footer={<AppFooter>Ready</AppFooter>}
    contentClass="p-4"
  >
    {children}
  </Screen>
</div>`,
      },
    ],
  },
  { group: "Overlays",
    preview: true,
    items: [
      {
        id: "dialog",
        label: "Dialog",
        view: DialogPreview,
        code: `import { createSignal } from "solid-js";
import { Button, Dialog } from "@nearui/solid/ui";

const [open, setOpen] = createSignal(false);

<Dialog
  open={open()}
  onClose={() => setOpen(false)}
  title="Delete run?"
  description="This removes the run and its step log."
  footer={
    <>
      <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      <Button variant="danger" onClick={() => setOpen(false)}>Delete run</Button>
    </>
  }
>
  Runs cannot be restored after deletion.
</Dialog>`,
      },
      {
        id: "dropdown-menu",
        label: "Dropdown menu",
        view: DropdownMenuPreview,
        code: `import { DropdownMenu } from "@nearui/solid/ui";

<DropdownMenu
  label="Run actions"
  groups={[
    {
      label: "Run",
      items: [
        { label: "Retry from failed step", onSelect: retry },
        { label: "Duplicate run", onSelect: duplicate },
      ],
    },
    {
      items: [{ label: "Delete run", danger: true, onSelect: remove }],
    },
  ]}
>
  Run actions
</DropdownMenu>`,
      },
      {
        id: "tooltip",
        label: "Tooltip",
        view: TooltipPreview,
        code: `import { Copy } from "@lucide/solid";
import { IconButton, Tooltip } from "@nearui/solid/ui";

<Tooltip label="Copy link">
  <IconButton label="Copy link" onClick={copy}>
    <Copy size={16} aria-hidden="true" />
  </IconButton>
</Tooltip>`,
      },
      {
        id: "popover",
        label: "Popover",
        view: PopoverPreview,
        code: `import { Popover, PopoverContent, PopoverTrigger } from "@nearui/solid/ui";

<Popover label="Run settings" placement="bottom-start">
  <PopoverTrigger>Run settings</PopoverTrigger>
  <PopoverContent>Change the run settings before starting.</PopoverContent>
</Popover>`,
      },
      {
        id: "alert-dialog",
        label: "Alert dialog",
        view: AlertDialogPreview,
        code: `import { AlertDialog } from "@nearui/solid/ui";

<AlertDialog
  open={open()}
  onOpenChange={setOpen}
  title="Delete this run?"
  description="The run and its step log leave the list."
  destructive
  confirmLabel="Delete run"
  onConfirm={remove}
/>`,
      },
      {
        id: "sheet",
        label: "Sheet",
        view: SheetPreview,
        code: `import { Sheet } from "@nearui/solid/ui";

<Sheet open={open()} onOpenChange={setOpen} title="Run settings" side="right">
  Change the run settings before starting.
</Sheet>`,
      },
      {
        id: "drawer",
        label: "Drawer",
        view: DrawerPreview,
        code: `import { Drawer } from "@nearui/solid/ui";

<Drawer open={open()} onOpenChange={setOpen} title="Run details">
  Every step keeps its own log.
</Drawer>`,
      },
      {
        id: "hover-card",
        label: "Hover card",
        view: HoverCardPreview,
        code: `import { HoverCard, HoverCardContent, HoverCardTrigger } from "@nearui/solid/ui";

<HoverCard>
  <HoverCardTrigger>Run alpha</HoverCardTrigger>
  <HoverCardContent label="Run alpha">Started at 09:41.</HoverCardContent>
</HoverCard>`,
      },
      {
        id: "context-menu",
        label: "Context menu",
        view: ContextMenuPreview,
        code: `import { ContextMenu } from "@nearui/solid/ui";

<ContextMenu items={[{ label: "Duplicate run", onSelect: duplicate }]}>
  <p>Right-click or press Shift+F10 here.</p>
</ContextMenu>`,
      },
      {
        id: "menubar",
        label: "Menubar",
        view: MenubarPreview,
        code: `import { Menubar } from "@nearui/solid/ui";

<Menubar
  label="Application"
  menus={[{ label: "Run", items: [{ label: "Retry", onSelect: retry }] }]}
/>`,
      },
      {
        id: "navigation-menu",
        label: "Navigation menu",
        view: NavigationMenuPreview,
        code: `import { NavigationMenu } from "@nearui/solid/ui";

<NavigationMenu
  label="Sections"
  items={[{ label: "Components", href: "/docs/components/button", current: true }]}
/>`,
      },
      {
        id: "command",
        label: "Command",
        view: CommandPreview,
        code: `import { Command } from "@nearui/solid/ui";

<Command
  label="Commands"
  placeholder="Search commands"
  items={[{ label: "Start a run", onSelect: start }]}
/>`,
      },
      {
        id: "direction",
        label: "Direction",
        view: DirectionPreview,
        code: `import { Direction } from "@nearui/solid/ui";

<Direction dir="rtl">Right-to-left content</Direction>`,
      },
    ],
  },
];

export { PrimitivesProvider } from "./primitives/context";
