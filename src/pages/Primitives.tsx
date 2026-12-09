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

export type PrimitiveId =
  | "button"
  | "icon-button"
  | "form-field"
  | "text-field"
  | "text-area"
  | "select"
  | "checkbox"
  | "switch"
  | "radio"
  | "number-input"
  | "slider"
  | "tag-input"
  | "toggle-group"
  | "form-example"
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
  | "dialog"
  | "dropdown-menu"
  | "tooltip"
  | "popover"
  | "collapsible"
  | "link"
  | "scroll-area";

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
        code: `import { Button } from "../../components/ui";

<Button onClick={save}>Save changes</Button>
<Button variant="secondary" size="sm">Preview</Button>
<Button variant="danger">Delete</Button>
<Button loading>Saving</Button>`,
      },
      {
        id: "icon-button",
        label: "Icon button",
        view: IconButtonPreview,
        code: `import { Plus } from "lucide-solid";
import { IconButton } from "../../components/ui";

<IconButton label="Add member" variant="outline">
  <Plus size={16} aria-hidden="true" />
</IconButton>`,
      },
      {
        id: "link",
        label: "Link",
        view: LinkPreview,
        code: `import { Link } from "../../components/ui";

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
        code: `import { FormField } from "../../components/ui";

<FormField label="Workspace name" hint="Shown to members." required>
  {(control) => <input {...control} />}
</FormField>`,
      },
      {
        id: "text-field",
        label: "Text field",
        view: TextFieldPreview,
        code: `import { createSignal } from "solid-js";
import { TextField } from "../../components/ui";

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
      {
        id: "text-area",
        label: "Text area",
        view: TextAreaPreview,
        code: `import { createSignal } from "solid-js";
import { TextArea } from "../../components/ui";

const [note, setNote] = createSignal("");

<TextArea
  label="Run description"
  value={note()}
  maxLength={160}
  hint="Shown in the run list."
  onInput={(event) => setNote(event.currentTarget.value)}
/>`,
      },
      {
        id: "select",
        label: "Select",
        view: SelectPreview,
        code: `import { For, createSignal } from "solid-js";
import { Select } from "../../components/ui";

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
      {
        id: "checkbox",
        label: "Checkbox",
        view: CheckboxPreview,
        code: `import { createSignal } from "solid-js";
import { Checkbox } from "../../components/ui";

const [digest, setDigest] = createSignal(true);

<Checkbox
  label="Include weekly digest"
  description="Send a compact summary every Monday."
  checked={digest()}
  onChange={(event) => setDigest(event.currentTarget.checked)}
/>`,
      },
      {
        id: "switch",
        label: "Switch",
        view: SwitchPreview,
        code: `import { createSignal } from "solid-js";
import { Switch } from "../../components/ui";

const [live, setLive] = createSignal(false);

<Switch
  label="Live notifications"
  description="Show new activity as it arrives."
  checked={live()}
  onChange={(event) => setLive(event.currentTarget.checked)}
/>`,
      },
      {
        id: "radio",
        label: "Radio",
        view: RadioPreview,
        code: `import { createSignal } from "solid-js";
import { Radio } from "../../components/ui";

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
      {
        id: "number-input",
        label: "Number input",
        view: NumberInputPreview,
        code: `import { createSignal } from "solid-js";
import { NumberInput } from "../../components/ui";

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
      {
        id: "slider",
        label: "Slider",
        view: SliderPreview,
        code: `import { createSignal } from "solid-js";
import { Slider } from "../../components/ui";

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
      {
        id: "tag-input",
        label: "Tag input",
        view: TagInputPreview,
        code: `import { createSignal } from "solid-js";
import { TagInput } from "../../components/ui";

const [tags, setTags] = createSignal(["billing"]);

<TagInput
  label="Run labels"
  values={tags()}
  onAdd={(value) => setTags([...tags(), value])}
  onRemove={(value) => setTags(tags().filter((tag) => tag !== value))}
/>`,
      },
      {
        id: "toggle-group",
        label: "Toggle group",
        view: ToggleGroupPreview,
        code: `import { createSignal } from "solid-js";
import { ToggleGroup } from "../../components/ui";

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
        code: `import { Card, Checkbox, Switch, TextField, Button } from "../../components/ui";

<Card title="Workspace settings" description="Alerts and delivery.">
  <TextField label="Notification email" type="email" value={email()} onInput={onEmail} />
  <Checkbox label="Weekly digest" checked={digest()} onChange={onDigest} />
  <Switch label="Live notifications" checked={live()} onChange={onLive} />
  <Button onClick={save}>Save settings</Button>
</Card>`,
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
        code: `import { Badge } from "../../components/ui";

<Badge tone="success" dot>Connected</Badge>
<Badge tone="warning">Needs attention</Badge>`,
      },
      {
        id: "rating",
        label: "Rating",
        view: RatingPreview,
        code: `import { createSignal } from "solid-js";
import { Rating } from "../../components/ui";

const [value, setValue] = createSignal(0);

<Rating label="Run quality" value={value()} onChange={setValue} />`,
      },
      {
        id: "spinner",
        label: "Spinner",
        view: SpinnerPreview,
        code: `import { Spinner } from "../../components/ui";

<Spinner label="Loading runs" />
<Spinner size="lg" />`,
      },
      {
        id: "skeleton",
        label: "Skeleton",
        view: SkeletonPreview,
        code: `import { Skeleton } from "../../components/ui";

<Skeleton lines={3} />`,
      },
      {
        id: "progress",
        label: "Progress",
        view: ProgressPreview,
        code: `import { Progress } from "../../components/ui";

<Progress label="Upload progress" value={60} hint="60% of the archive sent" />`,
      },
      {
        id: "alert",
        label: "Alert",
        view: AlertPreview,
        code: `import { Alert, Button } from "../../components/ui";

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
        code: `import { Toaster, pushToast } from "../../components/ui";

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
        code: `import { EmptyState, Button } from "../../components/ui";

<EmptyState
  framed
  title="No runs yet"
  description="Start a run to see its steps, tool calls and cost here."
  action={<Button size="sm">Start a run</Button>}
/>`,
      },
    ],
  },
  {
    group: "Disclosure",
    preview: true,
    items: [
      {
        id: "collapsible",
        label: "Collapsible",
        view: CollapsiblePreview,
        code: `import { createSignal } from "solid-js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../../components/ui";

const [open, setOpen] = createSignal(false);

<Collapsible open={open()} onOpenChange={setOpen}>
  <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
  <CollapsibleContent>Additional settings go here.</CollapsibleContent>
</Collapsible>`,
      },
    ],
  },
  {
    group: "Navigation",
    preview: true,
    items: [
      {
        id: "segmented-control",
        label: "Segmented control",
        view: SegmentedControlPreview,
        code: `import { createSignal } from "solid-js";
import { SegmentedControl } from "../../components/ui";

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
        code: `import { Tabs } from "../../components/ui";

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
        code: `import { Breadcrumb } from "../../components/ui";

<Breadcrumb
  items={[
    { label: "Components", href: "#/components/button" },
    { label: "Button" },
  ]}
/>`,
      },
      {
        id: "pagination",
        label: "Pagination",
        view: PaginationPreview,
        code: `import { createSignal } from "solid-js";
import { Pagination } from "../../components/ui";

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
        code: `import { Avatar } from "../../components/ui";

<Avatar name="Platform Team" size="md" status="online" />
<Avatar name="Support Team" size="lg" status="busy" />`,
      },
      {
        id: "card",
        label: "Card",
        view: CardPreview,
        code: `import { Card } from "../../components/ui";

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
        code: `import { Separator } from "../../components/ui";

<Separator />
<Separator label="or" />`,
      },
      {
        id: "kbd",
        label: "Kbd",
        view: KbdPreview,
        code: `import { Kbd } from "../../components/ui";

<span class="inline-flex items-center gap-1">
  <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> open search
</span>`,
      },
      {
        id: "accordion",
        label: "Accordion",
        view: AccordionPreview,
        code: `import { Accordion } from "../../components/ui";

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
        code: `import { ScrollArea } from "../../components/ui";

<ScrollArea class="h-48" ariaLabel="Example run steps">
  <ul><li>Example step</li></ul>
</ScrollArea>`,
      },
    ],
  },
  {
    group: "Overlays",
    preview: true,
    items: [
      {
        id: "dialog",
        label: "Dialog",
        view: DialogPreview,
        code: `import { createSignal } from "solid-js";
import { Button, Dialog } from "../../components/ui";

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
        code: `import { DropdownMenu } from "../../components/ui";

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
        code: `import { Copy } from "lucide-solid";
import { IconButton, Tooltip } from "../../components/ui";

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
        code: `import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui";

<Popover label="Run settings" placement="bottom-start">
  <PopoverTrigger>Run settings</PopoverTrigger>
  <PopoverContent>Change the run settings before starting.</PopoverContent>
</Popover>`,
      },
    ],
  },
];

export { PrimitivesProvider } from "./primitives/context";
