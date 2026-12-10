import type { ComponentDoc } from "../componentDocs";

/**
 * Reference data for the extra form primitives. Keys mirror the component ids
 * used by the primitives navigation; props mirror each exported props type.
 */
export const formExtraDocs: Record<string, ComponentDoc> = {
  label: {
    dependencies: ["solid-js"],
    props: [
      {
        name: "for",
        type: "string",
        description: "Id of the control the label is bound to.",
      },
      {
        name: "required",
        type: "boolean",
        default: "false",
        description: "Appends a danger-toned asterisk marker that is hidden from assistive technology.",
      },
      {
        name: "children",
        type: "JSX.Element",
        description: "Visible label content.",
      },
      {
        name: "class",
        type: "string",
        description: "Additional classes merged onto the label element.",
      },
      {
        name: "...rest",
        type: "JSX.LabelHTMLAttributes<HTMLLabelElement>",
        description: "Native label attributes.",
      },
    ],
    notes: ["Required is communicated to assistive technology by the bound control, not by the asterisk."],
  },
  "input-group": {
    dependencies: ["solid-js"],
    props: [
      {
        name: "start",
        type: "JSX.Element",
        description: "Addon rendered before the input, such as a scheme, icon, or text.",
      },
      {
        name: "end",
        type: "JSX.Element",
        description: "Addon rendered after the input, such as a unit, text, or button.",
      },
      {
        name: "inputClass",
        type: "string",
        description: "Extra classes for the native input element.",
      },
      {
        name: "class",
        type: "string",
        description: "Additional classes for the bordered group wrapper.",
      },
      {
        name: "...rest",
        type: 'Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "class">',
        description: "Native input attributes and value bindings.",
      },
    ],
    notes: ["Addons are plain elements; interactive addons must be native buttons with an accessible name."],
  },
  "input-otp": {
    dependencies: ["solid-js"],
    props: [
      {
        name: "length",
        type: "number",
        default: "6",
        description: "Number of single-character inputs.",
      },
      {
        name: "value",
        type: "string",
        description: "Controlled code; omit to let the component own the value.",
      },
      {
        name: "defaultValue",
        type: "string",
        description: "Initial code for uncontrolled usage.",
      },
      {
        name: "onChange",
        type: "(value: string) => void",
        description: "Called with the code whenever a slot changes.",
      },
      {
        name: "onComplete",
        type: "(value: string) => void",
        description: "Called once when every slot is filled.",
      },
      {
        name: "label",
        type: "string",
        default: '"One-time code"',
        description: "Accessible name for the group and the basis for each input's name.",
      },
      {
        name: "id",
        type: "string",
        description: "Base for generated input ids.",
      },
      {
        name: "name",
        type: "string",
        description: "Base for generated input name attributes.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Disables every slot.",
      },
      {
        name: "invalid",
        type: "boolean",
        default: "false",
        description: "Marks every slot invalid and tones the border with the danger color.",
      },
      {
        name: "class",
        type: "string",
        description: "Additional classes for the group wrapper.",
      },
    ],
    notes: [
      "The group is announced with role=group; each slot has its own character label.",
      "Pasting distributes characters from the focused slot, arrow keys move, and Backspace clears or steps back.",
      "The first slot uses autocomplete=one-time-code for platform autofill.",
    ],
  },
  combobox: {
    dependencies: ["solid-js", "lucide-solid (ChevronDown)"],
    props: [
      {
        name: "options",
        type: "ComboboxOption[]",
        description: "Options to filter; each is { value, label, disabled? }.",
      },
      {
        name: "value",
        type: "string | null",
        description: "Controlled selected option value; omit to let the component own it.",
      },
      {
        name: "defaultValue",
        type: "string | null",
        description: "Initial selected value for uncontrolled usage.",
      },
      {
        name: "onChange",
        type: "(value: string | null) => void",
        description: "Called with the selected option value.",
      },
      {
        name: "label",
        type: "string",
        description: "Visible label bound to the combobox input.",
      },
      {
        name: "placeholder",
        type: "string",
        description: "Placeholder for the text input.",
      },
      {
        name: "emptyMessage",
        type: "string",
        default: '"No matches"',
        description: "Status message shown when the query matches no option.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Disables the input and prevents opening the listbox.",
      },
      {
        name: "id",
        type: "string",
        description: "Id for the input; other listbox ids are generated.",
      },
      {
        name: "class",
        type: "string",
        description: "Additional classes for the outer wrapper.",
      },
    ],
    notes: [
      "The input keeps focus while the listbox is open; aria-activedescendant tracks the highlighted option.",
      "aria-controls names the listbox only while open, and the listbox stays mounted even when nothing matches; the empty message is a sibling role=status, so no reference dangles.",
      "Arrow keys wrap through the filtered options, Enter selects, and Escape closes without selecting.",
    ],
  },
  toggle: {
    dependencies: ["solid-js"],
    props: [
      {
        name: "pressed",
        type: "boolean",
        description: "Controlled pressed state; omit to let the toggle own it.",
      },
      {
        name: "defaultPressed",
        type: "boolean",
        default: "false",
        description: "Initial pressed state for uncontrolled usage.",
      },
      {
        name: "onPressedChange",
        type: "(pressed: boolean) => void",
        description: "Called with the next pressed state.",
      },
      {
        name: "size",
        type: '"sm" | "md"',
        default: '"md"',
        description: "Control height and text size.",
      },
      {
        name: "class",
        type: "string",
        description: "Additional classes merged onto the button.",
      },
      {
        name: "...rest",
        type: "JSX.ButtonHTMLAttributes<HTMLButtonElement>",
        description: "Native button attributes and children.",
      },
    ],
    notes: ["Renders a native button with aria-pressed and a keyboard-only ds-ring focus outline."],
  },
  "button-group": {
    dependencies: ["solid-js"],
    props: [
      {
        name: "children",
        type: "JSX.Element",
        description: "Direct button children to join into one row.",
      },
      {
        name: "label",
        type: "string",
        description: "Accessible name applied to the group.",
      },
      {
        name: "class",
        type: "string",
        description: "Additional classes for the group wrapper.",
      },
    ],
    notes: [
      "Children keep their own native tab stops; no roving tabindex is imposed.",
      "The group wraps on narrow screens and collapses the shared hairlines between buttons.",
    ],
  },
  calendar: {
    dependencies: ["solid-js", "lucide-solid (ChevronLeft, ChevronRight)"],
    props: [
      {
        name: "value",
        type: "Date | null",
        description: "Controlled selected date; omit to let the calendar own it.",
      },
      {
        name: "defaultValue",
        type: "Date",
        description: "Initial selected date for uncontrolled usage.",
      },
      {
        name: "defaultMonth",
        type: "Date",
        description: "Month shown when no value is selected.",
      },
      {
        name: "onChange",
        type: "(date: Date) => void",
        description: "Called with the selected day.",
      },
      {
        name: "onMonthChange",
        type: "(month: Date) => void",
        description: "Called with the first day of the month when paging or crossing a month from the grid.",
      },
      {
        name: "label",
        type: "string",
        default: '"Calendar"',
        description: "Accessible name for the grid.",
      },
      {
        name: "weekStartsOn",
        type: "0 | 1",
        default: "0",
        description: "First day of the week: Sunday or Monday.",
      },
      {
        name: "yearRange",
        type: "{ past: number; future: number }",
        default: "{ past: 10, future: 10 }",
        description: "Years offered by the header year select around the visible year.",
      },
      {
        name: "selectClass",
        type: "string",
        description: "Extra classes for the month/year selects in the header.",
      },
      {
        name: "class",
        type: "string",
        description: "Additional classes for the calendar root.",
      },
    ],
    notes: [
      "Renders a full six-week grid with role=grid, row, columnheader, and gridcell semantics.",
      "Arrow keys move by day or week, Home/End jump within the week, and PageUp/PageDown change month.",
      "The focused date is the single tab stop; adjacent-month days are selectable, and moving focus across a month boundary pages the grid.",
      "The header month/year selects jump the visible month directly; the focused day follows at the same day-of-month clamped to the target month.",
    ],
  },
  "range-calendar": {
    dependencies: ["solid-js", "lucide-solid (ChevronLeft, ChevronRight, ChevronDown)", "../calendar/grid"],
    props: [
      { name: "value", type: "{ from: Date | null; to: Date | null }", description: "Controlled range; omit to let the component own it." },
      { name: "defaultValue", type: "{ from: Date | null; to: Date | null }", description: "Initial range for uncontrolled usage." },
      { name: "defaultMonth", type: "Date", description: "Leading month shown when no value is selected." },
      { name: "onChange", type: "(range: { from: Date; to: Date | null }) => void", description: "Called on every completed click." },
      { name: "onMonthChange", type: "(month: Date) => void", description: "Called with the first day of the leading month when paging or jumping." },
      { name: "numberOfMonths", type: "1 | 2", default: "2", description: "Months rendered side by side." },
      { name: "label", type: "string", default: '"Calendar range"', description: "Accessible name for each grid." },
      { name: "weekStartsOn", type: "0 | 1", default: "0", description: "First day of the week." },
      { name: "yearRange", type: "{ past: number; future: number }", default: "{ past: 10, future: 10 }", description: "Years offered by the header year select." },
      { name: "class", type: "string", description: "Additional classes for the root." },
    ],
    notes: [
      "First click sets from, second click at or after from sets to (earlier clicks swap the pair), third click starts over.",
      "Days strictly between from and to render in-range; both endpoints render selected.",
      "Keyboard navigation matches Calendar across both grids.",
    ],
  },
  "date-picker": {
    dependencies: ["solid-js", "lucide-solid (CalendarDays, X)", "../calendar/Calendar", "../label/Label"],
    props: [
      {
        name: "value",
        type: "Date | null",
        description: "Controlled selected date; omit to let the date picker own it.",
      },
      {
        name: "defaultValue",
        type: "Date | null",
        description: "Initial selected date for uncontrolled usage.",
      },
      {
        name: "onChange",
        type: "(date: Date | null) => void",
        description: "Called with the selected day, or null when cleared.",
      },
      {
        name: "label",
        type: "string",
        description: "Visible label bound to the trigger and used in the dialog name.",
      },
      {
        name: "placeholder",
        type: "string",
        default: '"Pick a date"',
        description: "Text shown when no date is selected.",
      },
      {
        name: "clearLabel",
        type: "string",
        default: '"Clear date"',
        description: "Accessible name for the clear button.",
      },
      {
        name: "format",
        type: "(date: Date) => string",
        description: "Formats the selected date shown in the trigger.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Disables the trigger and hides the clear action.",
      },
      {
        name: "id",
        type: "string",
        description: "Id for the trigger; the panel id is generated.",
      },
      {
        name: "class",
        type: "string",
        description: "Additional classes for the outer wrapper.",
      },
    ],
    notes: [
      "The trigger is a native button that opens a dialog-styled panel anchored under the field.",
      "Opening moves focus to the calendar's focused day; Escape closes and returns focus to the trigger.",
      "Selecting a day closes the panel and returns focus to the trigger; the clear action sets the value to null without opening the panel.",
    ],
  },
  field: {
    dependencies: ["solid-js", "../label/Label"],
    props: [
      {
        name: "label",
        type: "JSX.Element",
        description: "Visible label rendered through Label and bound to the control id.",
      },
      {
        name: "description",
        type: "JSX.Element",
        description: "Supporting text wired into aria-describedby.",
      },
      {
        name: "error",
        type: "JSX.Element",
        description: "Error text wired into aria-describedby and aria-invalid.",
      },
      {
        name: "required",
        type: "boolean",
        default: "false",
        description: "Marks the label and control as required.",
      },
      {
        name: "id",
        type: "string",
        description: "Control id; a unique id is generated when omitted.",
      },
      {
        name: "children",
        type: "JSX.Element | ((control: FieldControl) => JSX.Element)",
        description: "A control, or a render prop receiving the id and ARIA wiring.",
      },
      {
        name: "class",
        type: "string",
        description: "Additional classes for the outer wrapper.",
      },
    ],
    notes: [
      "The render prop receives id, required, aria-required, aria-invalid, and a space-separated aria-describedby.",
      "Description and error messages get separate ids and can be present at the same time.",
    ],
  },
};
