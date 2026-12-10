import type { PrimitiveId } from "../Primitives";
import { chatDocs } from "./extra/ChatDocs";
import { dataDocs } from "./extra/DataDocs";
import { formExtraDocs } from "./extra/FormExtraDocs";
import { overlayDocs } from "./extra/OverlayDocs";

export type ComponentDocProp = {
  name: string;
  type: string;
  default?: string;
  description: string;
};

export type ComponentDoc = {
  dependencies: string[];
  props: ComponentDocProp[];
  notes?: string[];
};

/**
 * Ids with reference data. popover and scroll-area are documented before their
 * PrimitiveId/nav wiring; the union stays equivalent once PrimitiveId includes them.
 */
export type ComponentDocId = PrimitiveId | "popover" | "scroll-area";

/**
 * Reference data for every primitive page. Entries mirror the public props and
 * imports of the component sources, not the demo markup shown on each page.
 */
export const componentDocs: Partial<Record<ComponentDocId, ComponentDoc>> & Record<string, ComponentDoc> = {
  ...overlayDocs,
  ...formExtraDocs,
  ...dataDocs,
  ...chatDocs,
  "app-header": {
    dependencies: [],
    props: [
      { name: "children", type: "JSX.Element", description: "Title, breadcrumbs or leading content." },
      { name: "actions", type: "JSX.Element", description: "Trailing controls that wrap when space is limited." },
      { name: "class", type: "string", description: "Additional root classes." },
    ],
    notes: ["Renders a native header, with no fixed or sticky positioning. Screen keeps it outside the scrolling region."],
  },
  "app-footer": {
    dependencies: [],
    props: [
      { name: "children", type: "JSX.Element", description: "Status, secondary information or leading content." },
      { name: "actions", type: "JSX.Element", description: "Trailing controls that wrap when space is limited." },
      { name: "class", type: "string", description: "Additional root classes." },
    ],
    notes: ["Renders a native footer. Screen keeps it below the scrolling region without covering content."],
  },
  screen: {
    dependencies: ["solid-js", "@solidjs/web"],
    props: [
      { name: "sidebar", type: "JSX.Element", description: "Optional Sidebar instance with its own navigation state." },
      { name: "header", type: "JSX.Element", description: "Optional AppHeader or custom header." },
      { name: "footer", type: "JSX.Element", description: "Optional AppFooter or custom footer." },
      { name: "children", type: "JSX.Element", description: "Content inside the central scroll region." },
      { name: "class", type: "string", description: "Additional root classes." },
      { name: "contentClass", type: "string", description: "Additional scroll region classes." },
      { name: "contentAs", type: '"main" | "section"', default: '"main"', description: "Use section when embedding inside an existing main landmark." },
      { name: "contentLabel", type: "string", description: "Accessible name of the content region." },
    ],
    notes: ["Give the parent a definite height, such as h-dvh or h-96.", "Sidebar owns the desktop collapse and mobile drawer; header and footer stay outside the content scroll region."],
  },
  collapsible: {
    dependencies: ["solid-js", "./collapsible.css"],
    props: [
      { name: "children", type: "JSX.Element", description: "Composed CollapsibleTrigger and CollapsibleContent parts." },
      { name: "open", type: "boolean", description: "Controlled open state when supplied." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Initial state for uncontrolled usage." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the open state changes." },
      { name: "disabled", type: "boolean", default: "false", description: "Prevents state changes from the trigger." },
      { name: "id", type: "string", description: "Base for generated trigger and content IDs." },
      { name: "class", type: "string", description: "Additional root classes." },
    ],
    notes: ["Trigger and content must be children of Collapsible. Content stays mounted while closed and is hidden."],
  },
  link: {
    dependencies: ["solid-js"],
    props: [
      { name: "href", type: "string", description: "Anchor destination." },
      { name: "variant", type: '"default" | "muted" | "danger" | "inherit"', default: '"default"', description: "Link text tone." },
      { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Text size." },
      { name: "underline", type: '"always" | "hover" | "none"', default: '"hover"', description: "Underline behavior." },
      { name: "external", type: "boolean", default: "false", description: "Opens in a new tab unless target is explicitly set." },
      { name: "target", type: "string", description: "Native anchor browsing context; _blank is secured with rel tokens." },
      { name: "...rest", type: 'Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "href">', description: "Native anchor attributes and children." },
    ],
    notes: ["Links render native anchors; _blank targets include noopener and noreferrer."],
  },
  rating: {
    dependencies: ["solid-js", "lucide-solid (Star)", "./rating.css"],
    props: [
      { name: "value", type: "number", description: "Controlled rating; rounded and clamped between zero and max." },
      { name: "onChange", type: "(value: number) => void", description: "Receives the new rating; zero means cleared." },
      { name: "max", type: "number", default: "5", description: "Number of rating choices." },
      { name: "label", type: "string", default: '"Rating"', description: "Accessible name for the rating group." },
      { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Size of the rating icons." },
      { name: "readOnly", type: "boolean", default: "false", description: "Displays a rating without allowing changes; the group stays focusable so the value is announced." },
      { name: "disabled", type: "boolean", default: "false", description: "Disables the controls." },
      { name: "class", type: "string", description: "Additional wrapper classes." },
    ],
    notes: ["Arrow keys change the rating; Home or Delete clears it and End selects the maximum.", "A read-only rating keeps one tab stop so screen readers announce the current value; a disabled rating removes every star from the tab order."],
  },
  "form-field": {
    dependencies: ["solid-js"],
    props: [
      { name: "label", type: "JSX.Element", description: "Visible label associated with the control." },
      { name: "children", type: "(control: FormFieldControl) => JSX.Element", description: "Render the control and spread the supplied ID and accessibility attributes onto it." },
      { name: "hint", type: "JSX.Element", description: "Supporting text shown when no error is present." },
      { name: "error", type: "JSX.Element", description: "Validation message replacing the hint and setting aria-invalid." },
      { name: "required", type: "boolean", default: "false", description: "Marks the field and supplies the required attributes." },
      { name: "id", type: "string", description: "Control ID; generated when omitted." },
      { name: "class", type: "string", description: "Additional wrapper classes." },
    ],
    notes: ["Spread the render-prop attributes onto the actual form control to connect its label and message."],
  },
  button: {
    dependencies: ["solid-js", "../spinner/spinner.css"],
    props: [
      {
        name: "variant",
        type: '"primary" | "secondary" | "ghost" | "danger"',
        default: '"primary"',
        description: "Visual emphasis of the button.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        description: "Control height and horizontal padding.",
      },
      {
        name: "loading",
        type: "boolean",
        default: "false",
        description: "Shows the inline spinner, disables the button, and sets aria-busy.",
      },
      {
        name: "spinnerClass",
        type: "string",
        description: "Extra classes for the loading spinner; default classes stay.",
      },
      {
        name: "hoverEffect",
        type: '"lift" | "sheen" | "underline" | "none"',
        default: 'per variant',
        description: "Hover motion layered over variant colour/shadow feedback. Defaults: primary sheen, secondary/danger lift, ghost underline; none keeps only variant feedback.",
      },
      {
        name: "type",
        type: '"button" | "submit" | "reset"',
        default: '"button"',
        description: "Native button type; defaults to button so forms are not submitted accidentally.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Disables the button; also disabled while loading.",
      },
      {
        name: "children",
        type: "JSX.Element",
        description: "Button label or icon content.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes merged after the built-in styles.",
      },
      {
        name: "...rest",
        type: "JSX.ButtonHTMLAttributes<HTMLButtonElement>",
        description: "Remaining native button attributes and event handlers are forwarded.",
      },
    ],
    notes: [
      "Button styles rely on the shared design-token classes and ds-ring focus treatment.",
      "While loading, the button is disabled and renders a decorative spinner next to its children.",
      "Hover effects are token-timed, gated to hover-capable pointers, suppressed under prefers-reduced-motion, and never run while disabled.",
    ],
  },

  "icon-button": {
    dependencies: ["solid-js"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Accessible name applied as aria-label; required because the button has no visible text.",
      },
      {
        name: "variant",
        type: '"ghost" | "outline" | "solid"',
        default: '"ghost"',
        description: "Visual treatment of the square button.",
      },
      {
        name: "size",
        type: '"sm" | "md"',
        default: '"md"',
        description: "Square control size.",
      },
      {
        name: "pressed",
        type: "boolean",
        description: "Optional toggle state; true/false maps to aria-pressed and the selected background. Omit it for a plain action button, which then has no aria-pressed.",
      },
      {
        name: "hoverEffect",
        type: '"lift" | "sheen" | "underline" | "none"',
        default: 'per variant',
        description: "Hover motion layered over variant colour/shadow feedback. Defaults: solid sheen, outline lift, ghost none.",
      },
      {
        name: "showLabelOnHover",
        type: "boolean",
        default: "false",
        description: "Reveals label as visible text beside the icon on hover and focus-visible. The span is aria-hidden; the accessible name stays aria-label. Opt-in; never combine with Tooltip.",
      },
      {
        name: "children",
        type: "JSX.Element",
        description: "Icon content; mark decorative icons aria-hidden.",
      },
      {
        name: "type",
        type: '"button" | "submit" | "reset"',
        default: '"button"',
        description: "Native button type.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes merged after the built-in styles.",
      },
      {
        name: "...rest",
        type: "JSX.ButtonHTMLAttributes<HTMLButtonElement>",
        description: "Remaining native button attributes and event handlers are forwarded.",
      },
    ],
    notes: [
      "Use pressed for toggle buttons so the state is announced, not only styled; leave it out for one-shot actions so they are not announced as toggles.",
      "showLabelOnHover is opt-in and must not be combined with Tooltip; keyboard focus reveals the label as well.",
      "Hover effects are token-timed, gated to hover-capable pointers, suppressed under prefers-reduced-motion, and never run while disabled.",
    ],
  },

  "text-field": {
    dependencies: ["solid-js"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Visible label, also used to generate the input id.",
      },
      {
        name: "hint",
        type: "string",
        description: "Supporting message shown when there is no error.",
      },
      {
        name: "error",
        type: "string",
        description: "Error message; sets aria-invalid and replaces the hint in the message slot.",
      },
      {
        name: "id",
        type: "string",
        default: '"field-" + unique id',
        description: "Input id; a unique id is generated when omitted.",
      },
      {
        name: "required",
        type: "boolean",
        default: "false",
        description: "Marks the input required and appends a visual asterisk to the label.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the input element.",
      },
      {
        name: "...rest",
        type: "JSX.InputHTMLAttributes<HTMLInputElement>",
        description: "Native input attributes such as type, value, placeholder, onInput, and disabled.",
      },
    ],
    notes: [
      "The hint and error share one message element with id `${id}-message`; the input points at it with aria-describedby when either is present.",
      "The label is rendered separately from the input, so pass children-free input attributes only.",
    ],
  },

  "text-area": {
    dependencies: ["solid-js"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Visible label, also used to generate the textarea id.",
      },
      {
        name: "hint",
        type: "string",
        description: "Supporting message shown when there is no error.",
      },
      {
        name: "error",
        type: "string",
        description: "Error message; sets aria-invalid and replaces the hint in the message slot.",
      },
      {
        name: "id",
        type: "string",
        default: '"field-" + unique id',
        description: "Textarea id; a unique id is generated when omitted.",
      },
      {
        name: "required",
        type: "boolean",
        default: "false",
        description: "Marks the textarea required and appends a visual asterisk to the label.",
      },
      {
        name: "maxLength",
        type: "number",
        description: "Native character limit; also enables the used/total counter when value is a string.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the textarea element.",
      },
      {
        name: "...rest",
        type: "JSX.TextareaHTMLAttributes<HTMLTextAreaElement>",
        description: "Native textarea attributes such as value, placeholder, and onInput.",
      },
    ],
    notes: [
      "The character counter only appears when maxLength is set and value is a string.",
      "The textarea is resizable vertically and has a minimum height of 5rem.",
    ],
  },

  select: {
    dependencies: ["solid-js", "./select.css"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Visible label, also used to generate the select id.",
      },
      {
        name: "hint",
        type: "string",
        description: "Supporting message shown when there is no error.",
      },
      {
        name: "error",
        type: "string",
        description: "Error message; sets aria-invalid and replaces the hint in the message slot.",
      },
      {
        name: "id",
        type: "string",
        default: '"field-" + unique id',
        description: "Select id; a unique id is generated when omitted.",
      },
      {
        name: "required",
        type: "boolean",
        default: "false",
        description: "Marks the select required and appends a visual asterisk to the label.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the select element.",
      },
      {
        name: "...rest",
        type: "JSX.SelectHTMLAttributes<HTMLSelectElement>",
        description: "Native select attributes plus option children such as value and onChange.",
      },
    ],
    notes: [
      "The native select arrow is hidden by select.css; keep option children inside the component.",
      "The message element is rendered only when hint or error is present.",
    ],
  },

  checkbox: {
    dependencies: ["solid-js", "./checkbox.css"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Visible label text inside the wrapping label element.",
      },
      {
        name: "description",
        type: "string",
        description: "Optional secondary line under the label.",
      },
      {
        name: "checked",
        type: "boolean",
        description: "Native checked state; use with onChange for a controlled checkbox.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Disables the input and dims the whole label.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the wrapping label.",
      },
      {
        name: "...rest",
        type: 'Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type">',
        description: "Native checkbox attributes and event handlers; type is fixed to checkbox.",
      },
    ],
    notes: [
      "The input is wrapped by the label, so clicking the text toggles the checkbox.",
      "The visual box comes from checkbox.css using the ds-checkbox class.",
    ],
  },

  switch: {
    dependencies: ["solid-js", "./switch.css"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Visible label text inside the wrapping label element.",
      },
      {
        name: "description",
        type: "string",
        description: "Optional secondary line under the label.",
      },
      {
        name: "checked",
        type: "boolean",
        description: "Native checked state; use with onChange for a controlled switch.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Disables the input and dims the whole label.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the wrapping label.",
      },
      {
        name: "...rest",
        type: 'Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type">',
        description: "Native input attributes and event handlers; type is fixed to checkbox.",
      },
    ],
    notes: [
      "The component uses a checkbox input with role=\"switch\"; the track and thumb styling live in switch.css.",
      "The label span names the input through aria-labelledby, so the description stays out of the accessible name and is announced through aria-describedby; a consumer aria-describedby is kept.",
      "Read the state from event.currentTarget.checked in onChange.",
    ],
  },

  radio: {
    dependencies: ["solid-js", "./radio.css"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Visible label text inside the wrapping label element.",
      },
      {
        name: "description",
        type: "string",
        description: "Optional secondary line under the label.",
      },
      {
        name: "name",
        type: "string",
        description: "Groups radio inputs that share a native name.",
      },
      {
        name: "value",
        type: "string",
        description: "Value submitted by this radio and compared when controlling selection.",
      },
      {
        name: "checked",
        type: "boolean",
        description: "Native checked state for the individual radio.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Disables the input and dims the whole label.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the wrapping label.",
      },
      {
        name: "...rest",
        type: 'Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type">',
        description: "Native radio attributes and event handlers; type is fixed to radio.",
      },
    ],
    notes: [
      "Group radios by sharing name and drive checked from your own selected value.",
      "The label span names the input through aria-labelledby, so the description stays out of the accessible name and is announced through aria-describedby; a consumer aria-describedby is kept.",
      "The radio dot is styled by radio.css using the ds-radio class.",
    ],
  },

  "number-input": {
    dependencies: ["solid-js"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Visible label and accessible name for the spinbutton and its step buttons.",
      },
      {
        name: "value",
        type: "number",
        description: "Current numeric value; the field is fully controlled.",
      },
      {
        name: "onChange",
        type: "(value: number) => void",
        description: "Called with the clamped value after typing, stepping, or using the buttons.",
      },
      {
        name: "min",
        type: "number",
        default: "Number.NEGATIVE_INFINITY",
        description: "Lower bound; the decrease button disables and typed values clamp to it.",
      },
      {
        name: "max",
        type: "number",
        default: "Number.POSITIVE_INFINITY",
        description: "Upper bound; the increase button disables and typed values clamp to it.",
      },
      {
        name: "step",
        type: "number",
        default: "1",
        description: "Increment used by the +/- buttons and the arrow keys.",
      },
      {
        name: "unit",
        type: "string",
        description: "Optional suffix rendered inside the control, such as \"pods\".",
      },
      {
        name: "hint",
        type: "string",
        description: "Optional message under the control, linked with aria-describedby.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the outer grid.",
      },
    ],
    notes: [
      "Typed text is kept as a draft until blur or Enter, then parsed and clamped once; Enter submits by blurring, so onChange never fires twice. Invalid text is discarded.",
      "ArrowUp and ArrowDown step by the current step; the control exposes spinbutton ARIA values.",
      "Unlike the other form fields, NumberInput does not spread arbitrary native input attributes.",
    ],
  },

  slider: {
    dependencies: ["solid-js", "./slider.css"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Visible label and accessible name for the range input.",
      },
      {
        name: "value",
        type: "number",
        description: "Current value; the input is controlled and the display clamps it to the range.",
      },
      {
        name: "onChange",
        type: "(value: number) => void",
        description: "Called once per value change as the range moves.",
      },
      {
        name: "min",
        type: "number",
        default: "0",
        description: "Lower range bound.",
      },
      {
        name: "max",
        type: "number",
        default: "100",
        description: "Upper range bound.",
      },
      {
        name: "step",
        type: "number",
        default: "1",
        description: "Keyboard and pointer granularity.",
      },
      {
        name: "format",
        type: "(value: number) => string",
        default: "String",
        description: "Formats the value shown in the output and aria-valuetext.",
      },
      {
        name: "hint",
        type: "string",
        description: "Optional message under the slider, linked with aria-describedby.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Disables the input; track and thumb feedback are reduced.",
      },
      {
        name: "variant",
        type: '"default" | "success" | "warning" | "danger" | "info"',
        default: '"default"',
        description: "Fill colour of the track from the matching design token.",
      },
      {
        name: "thumb",
        type: '"default" | "filled" | "ring"',
        default: '"default"',
        description: "Thumb treatment: filled paints the thumb with the variant fill; ring adds an accent outline on hover and focus.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the outer grid.",
      },
    ],
    notes: [
      "The filled portion is painted through the --ds-slider-fill custom property.",
      "While dragging, the formatted value is also announced through a polite live region.",
      "The value is emitted once per movement through onInput; onChange is not called a second time when the gesture ends.",
    ],
  },

  "tag-input": {
    dependencies: ["solid-js"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Visible label and source for the generated input id.",
      },
      {
        name: "values",
        type: "string[]",
        description: "Current tags, rendered as removable Tag pills.",
      },
      {
        name: "onAdd",
        type: "(value: string) => void",
        description: "Called with a trimmed tag when Enter or comma is pressed.",
      },
      {
        name: "onRemove",
        type: "(value: string) => void",
        description: "Called from a tag's remove button or Backspace on an empty input.",
      },
      {
        name: "placeholder",
        type: "string",
        default: '"Add a tag"',
        description: "Input placeholder shown only while values is empty.",
      },
      {
        name: "hint",
        type: "string",
        default: '"Press Enter or comma to add."',
        description: "Message under the control; the default instruction is used when omitted.",
      },
      {
        name: "validate",
        type: "(value: string) => string | undefined",
        description: "Return an error string to block the tag and show native validation.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the outer grid.",
      },
    ],
    notes: [
      "Pressing Backspace in an empty field removes the last tag and keeps focus in the input.",
      "Validation uses setCustomValidity and reportValidity; the message clears on the next input.",
      "Each value is rendered with Tag using the neutral tone and a \"Remove <value>\" label.",
    ],
  },

  "toggle-group": {
    dependencies: ["solid-js"],
    props: [
      {
        name: "options",
        type: "{ value: string; label: string; icon?: JSX.Element }[]",
        description: "Toggle buttons to render, in order.",
      },
      {
        name: "values",
        type: "string[]",
        description: "Values that are currently pressed; the group supports multiple selections.",
      },
      {
        name: "onChange",
        type: "(values: string[]) => void",
        description: "Called with the next array after a button toggles.",
      },
      {
        name: "label",
        type: "string",
        description: "Accessible name applied to the group container.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the group.",
      },
    ],
    notes: [
      "Buttons use aria-pressed to expose their on/off state.",
      "Arrow keys and Home/End move focus between option buttons; selection still happens on click or Enter/Space.",
    ],
  },

  "form-example": {
    dependencies: [
      "solid-js (For)",
      "components/ui: Card, TextField, TextArea, Select, Checkbox, Switch, Radio, Button",
      "components/docs/Doc (Page)",
      "./context (usePrimitives, regions)",
    ],
    props: [
      {
        name: "Card.title",
        type: "string",
        description: "Heading of the example card.",
      },
      {
        name: "Card.description",
        type: "string",
        description: "Supporting text in the card header.",
      },
      {
        name: "TextField.label",
        type: "string",
        description: "Label for the notification email field.",
      },
      {
        name: "TextField.type",
        type: "string",
        default: '"text"',
        description: "Native input type; the example uses email.",
      },
      {
        name: "TextField.value",
        type: "string",
        description: "Controlled email value from the shared preview state.",
      },
      {
        name: "TextField.onInput",
        type: "InputEventHandler<HTMLInputElement, InputEvent>",
        description: "Writes each keystroke back to the shared state.",
      },
      {
        name: "TextField.error",
        type: "string",
        description: "Derived email validation message, when the address is incomplete.",
      },
      {
        name: "TextField.hint",
        type: "string",
        description: "Explains where alerts are sent.",
      },
      {
        name: "TextArea.label",
        type: "string",
        description: "Label for the run description field.",
      },
      {
        name: "TextArea.value",
        type: "string",
        description: "Controlled run description from the shared state.",
      },
      {
        name: "TextArea.maxLength",
        type: "number",
        default: "undefined",
        description: "Native limit; the example sets 160 and shows the counter.",
      },
      {
        name: "TextArea.onInput",
        type: "InputEventHandler<HTMLTextAreaElement, InputEvent>",
        description: "Writes the description back to the shared state.",
      },
      {
        name: "TextArea.hint",
        type: "string",
        description: "Notes that the description appears in the run list.",
      },
      {
        name: "Select.label",
        type: "string",
        description: "Label for the data-region selector.",
      },
      {
        name: "Select.value",
        type: "string",
        description: "Controlled region value.",
      },
      {
        name: "Select.onChange",
        type: "ChangeEventHandler<HTMLSelectElement, Event>",
        description: "Stores the selected region in the shared state.",
      },
      {
        name: "Select.hint",
        type: "string",
        description: "Explains that the region controls where new data is stored.",
      },
      {
        name: "Checkbox.label",
        type: "string",
        description: "Text for the weekly digest option.",
      },
      {
        name: "Checkbox.description",
        type: "string",
        description: "Schedule detail shown under the digest label.",
      },
      {
        name: "Checkbox.checked",
        type: "boolean",
        description: "Controlled digest preference.",
      },
      {
        name: "Checkbox.onChange",
        type: "ChangeEventHandler<HTMLInputElement, Event>",
        description: "Stores event.currentTarget.checked.",
      },
      {
        name: "Switch.label",
        type: "string",
        description: "Text for the live notifications option.",
      },
      {
        name: "Switch.checked",
        type: "boolean",
        description: "Controlled live notifications preference.",
      },
      {
        name: "Switch.onChange",
        type: "ChangeEventHandler<HTMLInputElement, Event>",
        description: "Stores event.currentTarget.checked.",
      },
      {
        name: "Radio.name",
        type: "string",
        description: "Shared native name for the invite radios.",
      },
      {
        name: "Radio.value",
        type: "string",
        description: "Invite mode represented by each radio.",
      },
      {
        name: "Radio.label",
        type: "string",
        description: "Visible text for the radio.",
      },
      {
        name: "Radio.checked",
        type: "boolean",
        description: "True when the shared invite value matches this radio.",
      },
      {
        name: "Radio.onChange",
        type: "ChangeEventHandler<HTMLInputElement, Event>",
        description: "Sets the shared invite value to this radio's value.",
      },
      {
        name: "Button.onClick",
        type: "MouseEventHandler<HTMLButtonElement>",
        description: "Runs the example save action and updates the saved flag.",
      },
      {
        name: "Button.children",
        type: "JSX.Element",
        description: "Save/Saved label, driven by the saved flag.",
      },
    ],
    notes: [
      "This page is a composition, not an exported primitive: FormExamplePreview itself accepts no props.",
      "The listed rows are the composed control props used in the example. State comes from usePrimitives() so the form stays in sync with the individual preview pages.",
      "The Save button is a live status demonstration; the page changes its label to Saved instead of persisting anything.",
    ],
  },

  badge: {
    dependencies: ["solid-js", "./badge.css"],
    props: [
      {
        name: "tone",
        type: '"neutral" | "info" | "success" | "warning" | "danger"',
        default: '"neutral"',
        description: "Color pair for the badge background and text.",
      },
      {
        name: "dot",
        type: "boolean",
        default: "false",
        description: "Shows a small decorative status dot before the content.",
      },
      {
        name: "children",
        type: "JSX.Element",
        description: "Badge text or inline content.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the span.",
      },
      {
        name: "...rest",
        type: "JSX.HTMLAttributes<HTMLSpanElement>",
        description: "Remaining native span attributes are forwarded.",
      },
    ],
    notes: ["The dot is aria-hidden; put the meaning in the badge text."],
  },

  spinner: {
    dependencies: ["./spinner.css"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Optional visible text; when present the wrapper gets role=\"status\".",
      },
      {
        name: "size",
        type: '"sm" | "lg"',
        default: '"sm"',
        description: "Spinner diameter; lg uses the ds-spinner-lg modifier.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the inline wrapper.",
      },
    ],
    notes: [
      "The spinner itself is aria-hidden; screen readers only hear the status role and label when a label is supplied.",
    ],
  },

  skeleton: {
    dependencies: ["solid-js", "./skeleton.css"],
    props: [
      {
        name: "lines",
        type: "number",
        default: "1",
        description: "Number of placeholder bars to render.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to every bar.",
      },
    ],
    notes: ['Skeleton is always aria-hidden="true" and produces decorative placeholder bars only.'],
  },

  progress: {
    dependencies: [],
    props: [
      {
        name: "value",
        type: "number",
        description: "Current progress amount; clamped between 0 and max.",
      },
      {
        name: "max",
        type: "number",
        default: "100",
        description: "Upper bound used for the percentage and aria-valuemax.",
      },
      {
        name: "label",
        type: "string",
        description: "Visible label and accessible name of the progress bar.",
      },
      {
        name: "hint",
        type: "string",
        description: "Optional message below the bar.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the outer grid.",
      },
    ],
    notes: [
      "The bar exposes role=\"progressbar\" with aria-valuemin, aria-valuemax, and aria-valuenow.",
      "The visible percentage and bar width are both clamped to 0-100%.",
    ],
  },

  alert: {
    dependencies: ["solid-js", "lucide-solid (Info, CircleCheck, TriangleAlert, CircleAlert, X)"],
    props: [
      {
        name: "tone",
        type: '"info" | "success" | "warning" | "danger"',
        default: '"info"',
        description: "Selects the icon, colors, and live-region role.",
      },
      {
        name: "title",
        type: "string",
        description: "Bold message heading.",
      },
      {
        name: "children",
        type: "JSX.Element",
        description: "Optional body content under the title.",
      },
      {
        name: "action",
        type: "JSX.Element",
        description: "Optional control rendered under the body, such as a button.",
      },
      {
        name: "onDismiss",
        type: "() => void",
        description: "When provided, renders a dismiss button and calls this handler.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the alert container.",
      },
      {
        name: "...rest",
        type: "JSX.HTMLAttributes<HTMLDivElement>",
        description: "Remaining native div attributes are forwarded.",
      },
    ],
    notes: [
      "Danger alerts use role=\"alert\"; every other tone uses role=\"status\".",
      "The dismiss button is not rendered unless onDismiss is supplied.",
    ],
  },

  toast: {
    dependencies: ["solid-js", "lucide-solid (Info, CircleCheck, TriangleAlert, CircleAlert, X)", "./toast.css"],
    props: [
      {
        name: "Toaster.class",
        type: "string",
        description: "Extra classes applied to the fixed toast region.",
      },
      {
        name: "pushToast.title",
        type: "string",
        description: "Required heading of the notification.",
      },
      {
        name: "pushToast.description",
        type: "string",
        description: "Optional supporting line.",
      },
      {
        name: "pushToast.tone",
        type: '"info" | "success" | "warning" | "danger"',
        default: '"info"',
        description: "Icon and color treatment; danger toasts also use role=\"alert\".",
      },
      {
        name: "pushToast.action",
        type: "{ label: string; onSelect: () => void }",
        description: "Optional action button; selecting it runs onSelect and dismisses the toast.",
      },
      {
        name: "pushToast.duration",
        type: "number",
        default: "5000",
        description: "Lifetime in milliseconds before the toast dismisses itself.",
      },
    ],
    notes: [
      "pushToast returns the generated string id; dismissToast(id) removes one and dismissAllToasts() clears the stack.",
      "The toast store lives at module scope. Mount one Toaster near the app root.",
      "Auto-dismiss timers pause while the pointer or focus is inside the toast region.",
      "The Toaster renders a bottom-right stack with a dismiss-all control when more than one toast is visible.",
    ],
  },

  "empty-state": {
    dependencies: ["solid-js (type only)"],
    props: [
      {
        name: "title",
        type: "string",
        description: "Primary empty-state message.",
      },
      {
        name: "description",
        type: "string",
        description: "Supporting explanation under the title.",
      },
      {
        name: "action",
        type: "JSX.Element",
        description: "Optional call to action below the description.",
      },
      {
        name: "icon",
        type: "JSX.Element",
        description: "Optional icon shown in a decorative circular badge.",
      },
      {
        name: "framed",
        type: "boolean",
        default: "false",
        description: "Adds a bordered, surface-colored frame around the state.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the container.",
      },
    ],
    notes: ["The icon wrapper is aria-hidden; the title and description carry the meaning."],
  },

  "segmented-control": {
    dependencies: ["solid-js"],
    props: [
      {
        name: "options",
        type: "{ value: string; label: string; icon?: JSX.Element }[]",
        description: "Segments to render, in order.",
      },
      {
        name: "value",
        type: "string",
        description: "Value of the currently selected segment.",
      },
      {
        name: "onChange",
        type: "(value: string) => void",
        description: "Called with the segment value on click or arrow-key navigation.",
      },
      {
        name: "label",
        type: "string",
        description: "Accessible name applied to the radiogroup.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the group.",
      },
    ],
    notes: [
      "The control is a radiogroup of buttons: selected segments use role=\"radio\" and aria-checked.",
      "Arrow keys move and change selection; Home and End jump to the first and last segment.",
      "Only one segment is tabbable (roving tabindex); when value matches no option, the first segment is the tab stop so the group stays reachable.",
    ],
  },

  tabs: {
    dependencies: ["solid-js"],
    props: [
      {
        name: "items",
        type: "{ id: string; label: string; content: JSX.Element }[]",
        description: "Tabs to render; the first item is selected initially.",
      },
      {
        name: "label",
        type: "string",
        description: "Accessible name applied to the tablist.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the outer wrapper.",
      },
    ],
    notes: [
      "Active state is internal and starts at items[0].id; if items change and the selected id disappears, the first remaining item becomes active.",
      "Ids for tabs and panels are generated with createUniqueId; the active tab points at its rendered panel with aria-controls, and inactive tabs omit the attribute so no id dangles.",
      "Arrow keys move between tabs and activate them; Home and End jump to the edges.",
    ],
  },

  breadcrumb: {
    dependencies: ["solid-js"],
    props: [
      {
        name: "items",
        type: "{ label: string; href?: string }[]",
        description: "Trail entries in display order.",
      },
      {
        name: "label",
        type: "string",
        default: '"Breadcrumb"',
        description: "Accessible name applied to the nav element.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the nav.",
      },
    ],
    notes: [
      "The last item is rendered as text with aria-current=\"page\" and is never a link.",
      "Earlier items become links only when href is provided; otherwise they render as muted text.",
      "A decorative slash separates items.",
    ],
  },

  pagination: {
    dependencies: ["solid-js"],
    props: [
      {
        name: "page",
        type: "number",
        description: "Current page; clamped to the valid 1..pageCount range.",
      },
      {
        name: "pageCount",
        type: "number",
        description: "Total number of pages; treated as at least 1.",
      },
      {
        name: "onChange",
        type: "(page: number) => void",
        description: "Called with the next page when a page or Previous/Next button is used.",
      },
      {
        name: "label",
        type: "string",
        default: '"Pagination"',
        description: "Accessible name applied to the nav element.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the nav.",
      },
    ],
    notes: [
      "Previous and Next are disabled at the first and last page; go() never emits an out-of-range page.",
      "For more than seven pages, the window shows the first page, last page, current page +/- 1, and gap ellipses.",
      "The current page button gets aria-current=\"page\".",
    ],
  },

  avatar: {
    dependencies: ["solid-js"],
    props: [
      {
        name: "name",
        type: "string",
        description: "Person or entity name; also the accessible label and initials source.",
      },
      {
        name: "src",
        type: "string",
        description: "Optional image URL; falls back to initials when absent or the image fails to load.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        description: "Avatar diameter and text/status-dot scale.",
      },
      {
        name: "status",
        type: '"online" | "away" | "busy" | "offline"',
        description: "Optional presence dot with a screen-reader-only status label.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the outer span.",
      },
    ],
    notes: [
      "Initials come from the first two whitespace-separated words of name.",
      "The tint is derived deterministically from a hash of name.",
      "The wrapper exposes role=\"img\" with aria-label={name}; the actual img has an empty alt and the status dot adds hidden text.",
    ],
  },

  card: {
    dependencies: ["solid-js (type only)"],
    props: [
      {
        name: "title",
        type: "string",
        description: "Optional card heading.",
      },
      {
        name: "description",
        type: "string",
        description: "Optional muted line under the title.",
      },
      {
        name: "action",
        type: "JSX.Element",
        description: "Optional control placed at the right of the header.",
      },
      {
        name: "footer",
        type: "JSX.Element",
        description: "Optional footer content separated by a top border.",
      },
      {
        name: "children",
        type: "JSX.Element",
        description: "Card body content.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the section.",
      },
    ],
    notes: [
      "The header renders only when title, description, or action is present.",
      "Card does not forward arbitrary native section attributes.",
    ],
  },

  separator: {
    dependencies: [],
    props: [
      {
        name: "label",
        type: "string",
        description: "Optional centered label; ignored for the vertical variant.",
      },
      {
        name: "vertical",
        type: "boolean",
        default: "false",
        description: "Renders a vertical inline divider instead of a horizontal rule.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the separator element.",
      },
    ],
    notes: [
      "Without label or vertical, renders a native hr.",
      "Vertical separators use role=\"separator\" and aria-orientation=\"vertical\"; labeled separators use a div with flanking lines.",
    ],
  },

  kbd: {
    dependencies: ["solid-js (type only)"],
    props: [
      {
        name: "children",
        type: "JSX.Element",
        description: "Key or shortcut text.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the kbd element.",
      },
    ],
    notes: ["Use one Kbd per key and place a Separator or plain text between keys in a shortcut."],
  },

  accordion: {
    dependencies: ["solid-js", "lucide-solid (ChevronDown)"],
    props: [
      {
        name: "items",
        type: "{ id: string; title: string; content: JSX.Element }[]",
        description: "Sections to render, identified by stable unique ids.",
      },
      {
        name: "label",
        type: "string",
        description: "Optional accessible name applied to the container.",
      },
      {
        name: "allowMultiple",
        type: "boolean",
        default: "false",
        description: "Keeps previously open sections open instead of closing them when another opens.",
      },
      {
        name: "defaultOpen",
        type: "string[]",
        default: "[]",
        description: "Ids that start expanded.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the container.",
      },
    ],
    notes: [
      "Open state is internal and initialized from defaultOpen; there is no onOpenChange callback.",
      "Triggers wire aria-expanded and aria-controls to generated panel ids; the chevron rotates when open.",
      "Sections are separated by borders and the panel is mounted only while open.",
    ],
  },

  dialog: {
    dependencies: ["solid-js", "lucide-solid (X)"],
    props: [
      {
        name: "open",
        type: "boolean",
        description: "Controls whether the dialog is mounted and visible.",
      },
      {
        name: "onClose",
        type: "() => void",
        description: "Called by Escape, the backdrop, or the close button.",
      },
      {
        name: "title",
        type: "string",
        description: "Dialog heading, also wired to aria-labelledby.",
      },
      {
        name: "description",
        type: "string",
        description: "Optional supporting text linked with aria-describedby.",
      },
      {
        name: "children",
        type: "JSX.Element",
        description: "Scrollable body content.",
      },
      {
        name: "footer",
        type: "JSX.Element",
        description: "Optional right-aligned footer actions.",
      },
      {
        name: "closeLabel",
        type: "string",
        default: '"Close"',
        description: "Accessible label for the header close button; the backdrop is always labeled \"Close dialog\".",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the dialog panel.",
      },
    ],
    notes: [
      "Focus moves to the first focusable element (or the panel) on open and is restored on close.",
      "Tab and Shift+Tab are trapped inside the panel; Escape and backdrop clicks call onClose.",
      "Only the topmost open modal takes Tab and Escape: stacked dialogs close one layer per Escape, and a popover or focused tooltip opened from inside closes before its dialog.",
      "While open, the page outside the dialog is inert and aria-hidden; closing restores every attribute, so stacked modals unwind without leaving the page locked or exposed.",
      "The panel is a bottom sheet on small screens and a centered modal from the sm breakpoint up.",
    ],
  },

  "dropdown-menu": {
    dependencies: ["solid-js", "lucide-solid (Check, ChevronDown)"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Accessible name applied to the menu popup.",
      },
      {
        name: "children",
        type: "JSX.Element",
        description: "Content of the trigger button; a chevron is appended automatically.",
      },
      {
        name: "groups",
        type: "{ label?: string; items: MenuItem[] }[]",
        description: "Menu sections; groups after the first get a top divider.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the relative wrapper.",
      },
    ],
    notes: [
      "MenuItem is { label: string; onSelect?: () => void; disabled?: boolean; danger?: boolean; shortcut?: string; icon?: JSX.Element; checked?: boolean }.",
      "Selecting an item runs onSelect and closes the menu; clicking outside, pressing Escape, or tabbing away also closes it.",
      "Arrow keys and Home/End move focus among enabled items; disabled items are skipped.",
      "checked renders a checkmark in the icon slot and switches the item to role=menuitemcheckbox with aria-checked; checked={false} renders the slot but no mark.",
      "Items without checked keep role=menuitem and no aria-checked.",
      "shortcut is rendered as plain kbd text and is not registered as a global key handler.",
    ],
  },

  tooltip: {
    dependencies: ["solid-js", "solid-js/web (Portal)", "./tooltip.css"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Tooltip text shown in the portal panel.",
      },
      {
        name: "children",
        type: "JSX.Element",
        description: "Trigger content wrapped by the tooltip. The first focusable descendant is linked with aria-describedby.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the tooltip wrapper.",
      },
      {
        name: "style",
        type: "JSX.CSSProperties",
        description: "Inline styles applied to the tooltip wrapper.",
      },
      {
        name: "side",
        type: "\"top\" | \"bottom\" | \"left\" | \"right\"",
        description: "Preferred side for the panel. Defaults to top; flips when the viewport has more space on the opposite side.",
      },
      {
        name: "align",
        type: "\"start\" | \"center\" | \"end\"",
        description: "Alignment along the trigger on the cross axis. Defaults to center.",
      },
      {
        name: "delay",
        type: "number",
        description: "Hover delay in milliseconds before the panel appears. Defaults to 350; keyboard focus opens immediately.",
      },
    ],
    notes: [
      "The panel renders through a portal with fixed positioning, so scroll containers (for example a collapsed sidebar rail) cannot clip it.",
      "The trigger is linked to the panel with aria-describedby; an existing aria-describedby on the trigger is kept, with the tooltip id appended. The panel uses role=\"tooltip\".",
      "The panel accepts pointer events and closes only after the pointer leaves both trigger and panel.",
      "Escape dismisses an open tooltip while its trigger or panel holds focus, and focus stays on the trigger's control; a tooltip without focus inside leaves Escape to the dialog behind it.",
      "Position flips to the roomier side and clamps to the viewport on scroll and resize.",
    ],
  },

  popover: {
    dependencies: ["solid-js", "solid-js/web (Portal)", "./popover.css"],
    props: [
      {
        name: "label",
        type: "string",
        description: "Accessible name for the content panel when aria-labelledby is not supplied.",
      },
      {
        name: "children",
        type: "JSX.Element",
        description: "The trigger and content subcomponents; both must be descendants of Popover.",
      },
      {
        name: "open",
        type: "boolean",
        description: "Controlled open state. Omit to let Popover own the state internally.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        default: "false",
        description: "Initial open state when the component is uncontrolled.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Called when an open or close request changes the state.",
      },
      {
        name: "placement",
        type: "PopoverPlacement",
        default: '"bottom"',
        description: "Preferred side and alignment; flips to the opposite side when the viewport is too small.",
      },
      {
        name: "offset",
        type: "number",
        default: "6",
        description: "Gap in pixels between the trigger and the panel.",
      },
      {
        name: "closeOnOutsideClick",
        type: "boolean",
        default: "true",
        description: "Closes when a pointer or focus event lands outside the trigger and panel.",
      },
      {
        name: "closeOnEscape",
        type: "boolean",
        default: "true",
        description: "Closes on Escape and restores focus to the trigger.",
      },
      {
        name: "autoFocus",
        type: "boolean",
        default: "true",
        description: "Moves focus to the panel when it opens.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the inline root wrapper.",
      },
      {
        name: "PopoverTrigger.children",
        type: "JSX.Element",
        description: "Visible trigger content; the trigger renders a styled button.",
      },
      {
        name: "PopoverTrigger.type",
        type: '"button" | "submit" | "reset"',
        default: '"button"',
        description: "Native button type.",
      },
      {
        name: "PopoverTrigger.id",
        type: "string",
        default: "Generated trigger id",
        description: "Overrides the generated id used by aria-controls.",
      },
      {
        name: "PopoverTrigger.onClick",
        type: "(event: MouseEvent) => void",
        description: "Runs before the built-in toggle; call preventDefault to suppress it.",
      },
      {
        name: "PopoverTrigger.onKeyDown",
        type: "(event: KeyboardEvent) => void",
        description: "Runs before ArrowDown/ArrowUp open and Escape close; call preventDefault to suppress them.",
      },
      {
        name: "PopoverTrigger...rest",
        type: 'Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "onKeyDown">',
        description: "Remaining native button attributes, including class and ref, are forwarded.",
      },
      {
        name: "PopoverContent.children",
        type: "JSX.Element",
        description: "Panel body content.",
      },
      {
        name: "PopoverContent.class",
        type: "string",
        description: "Extra classes applied to the portaled panel.",
      },
      {
        name: "PopoverContent.id",
        type: "string",
        default: "Generated panel id",
        description: "Panel id. A provided id replaces the generated one for both the panel and the trigger's aria-controls.",
      },
      {
        name: "PopoverContent.aria-labelledby",
        type: "string",
        description: "ID of an external label; when present it replaces the label prop on the panel.",
      },
      {
        name: "PopoverContent.aria-describedby",
        type: "string",
        description: "ID of optional descriptive text for the panel.",
      },
    ],
    notes: [
      "Popover is a compound primitive: render PopoverTrigger and PopoverContent inside it. The subcomponents throw if used without the root context.",
      "Trigger sets aria-haspopup=\"dialog\", aria-expanded, and aria-controls; ArrowDown/ArrowUp opens a closed popover and Escape closes an open one.",
      "PopoverContent is portaled to the document body and positioned fixed from the trigger rect, flipping and clamping to keep 8px from the viewport edges.",
      "Position is recalculated on window resize, capture-phase scroll, and ResizeObserver changes to the trigger and panel.",
      "The panel renders only while open, uses role=\"dialog\", and receives tabindex -1 so it can be focused on open.",
      "A panel opened from inside another popover's content (nested popover, color picker card) counts as part of the outer popover: outside clicks and focus there do not close it, and Escape closes only the innermost.",
      "The panel carries the trigger subtree's theme markers (.dark / .light / data-theme) when that subtree is not the document root, so a portaled panel keeps the trigger's theme.",
    ],
  },

  "scroll-area": {
    dependencies: ["solid-js", "./scroll-area.css"],
    props: [
      {
        name: "children",
        type: "JSX.Element",
        description: "Scrollable content.",
      },
      {
        name: "viewportClass",
        type: "string",
        description: "Extra classes applied to the scrolling viewport.",
      },
      {
        name: "orientation",
        type: '"vertical" | "horizontal" | "both"',
        default: '"vertical"',
        description: "Axes allowed to scroll, exposed on the viewport as data-orientation.",
      },
      {
        name: "ariaLabel",
        type: "string",
        default: '"Scrollable content"',
        description: "Accessible name of the focusable region.",
      },
      {
        name: "tabIndex",
        type: "number",
        default: "0",
        description: "Viewport tab index; set -1 when the content already provides focus targets.",
      },
      {
        name: "onScroll",
        type: "(event: Event & { currentTarget: HTMLDivElement }) => void",
        description: "Called with the native viewport scroll event; replaces the root div's onScroll.",
      },
      {
        name: "viewportRef",
        type: "(element: HTMLDivElement) => void",
        description: "Receives the scrolling viewport element.",
      },
      {
        name: "class",
        type: "string",
        description: "Extra classes applied to the outer root.",
      },
      {
        name: "...rest",
        type: 'Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "onScroll">',
        description: "Remaining native div attributes are forwarded to the outer root.",
      },
    ],
    notes: [
      "Scrolling stays native; scroll-area.css provides the token-themed viewport, hidden native scrollbar, focus treatment, and orientation-based overflow.",
      "The viewport is role=\"region\" with the accessible name from ariaLabel and is keyboard-scrollable via its default tabIndex.",
      "The root and viewport are separate elements: root attributes land on the outer div, while viewportClass and viewportRef target the scrolling element.",
    ],
  },
};
