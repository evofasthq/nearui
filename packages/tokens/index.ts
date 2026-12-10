

export type ColorToken = {
  name: string;
  token: string;
  value: string;
  /** `solid` paints the chip with the token; `text` shows an Aa specimen. */
  kind?: "solid" | "text";
};

export type ColorGroup = { title: string; note: string; tokens: ColorToken[] };

export const colorGroups: ColorGroup[] = [
  {
    title: "Text",
    note: "One ink per job. Muted for supporting copy, placeholder for empty fields.",
    tokens: [
      { name: "Ink", token: "--aui-ink", value: "rgba(0,0,0,.88)", kind: "text" },
      { name: "Muted", token: "--aui-muted", value: "rgba(0,0,0,.62)", kind: "text" },
      { name: "Placeholder", token: "--aui-placeholder", value: "rgba(0,0,0,.56)", kind: "text" },
    ],
  },
  {
    title: "Surfaces",
    note: "Surface is the page, subtle is a wash, overlay floats above it, and backdrop dims the page behind a layer.",
    tokens: [
      { name: "Surface", token: "--aui-surface", value: "#ffffff" },
      { name: "Subtle", token: "--aui-subtle", value: "rgba(0,0,0,.03)" },
      { name: "Overlay", token: "--aui-overlay", value: "#ffffff" },
      { name: "Backdrop", token: "--aui-backdrop", value: "rgba(0,0,0,.4)" },
    ],
  },
  {
    title: "Borders",
    note: "Hairline for grouping, control border for anything you can edit, strong only when a border is the main affordance.",
    tokens: [
      { name: "Border", token: "--aui-border", value: "rgba(0,0,0,.08)" },
      { name: "Border strong", token: "--aui-border-strong", value: "rgba(0,0,0,.13)" },
      { name: "Control border", token: "--aui-control-border", value: "rgba(0,0,0,.5)" },
    ],
  },
  {
    title: "Actions",
    note: "Primary is the filled action, focus is the one ring.",
    tokens: [
      { name: "Primary", token: "--aui-primary", value: "rgba(0,0,0,.88)", kind: "text" },
      { name: "On primary", token: "--aui-on-primary", value: "#ffffff" },
      { name: "Focus", token: "--aui-focus", value: "rgba(0,96,226,.7)" },
    ],
  },
  {
    title: "Status",
    note: "Every status ships a solid text color and a soft wash for backgrounds.",
    tokens: [
      { name: "Danger", token: "--aui-danger", value: "#c4320a", kind: "text" },
      { name: "On danger", token: "--aui-on-danger", value: "#ffffff" },
      { name: "Danger soft", token: "--aui-danger-soft", value: "rgba(240,68,56,.1)" },
      { name: "Warning", token: "--aui-warning", value: "#955000", kind: "text" },
      { name: "Warning soft", token: "--aui-warning-soft", value: "rgba(242,138,46,.12)" },
      { name: "Success", token: "--aui-success", value: "#176f40", kind: "text" },
      { name: "Success soft", token: "--aui-success-soft", value: "rgba(95,200,138,.14)" },
      { name: "Info", token: "--aui-info", value: "#0066cc", kind: "text" },
      { name: "Info soft", token: "--aui-info-soft", value: "rgba(1,144,254,.1)" },
    ],
  },
  {
    title: "Palette",
    note: "Data and illustration only. Never a UI affordance on its own.",
    tokens: [
      { name: "Blue", token: "--aui-blue", value: "#0190fe" },
      { name: "Green", token: "--aui-green", value: "#5fc88a" },
      { name: "Amber", token: "--aui-amber", value: "#e8b000" },
      { name: "Orange", token: "--aui-orange", value: "#f28a2e" },
      { name: "Red", token: "--aui-red", value: "#f04438" },
      { name: "Pink", token: "--aui-pink", value: "#ee3e9e" },
      { name: "Purple", token: "--aui-purple", value: "#a651f0" },
      { name: "Teal", token: "--aui-teal", value: "#13b3a0" },
      { name: "Cyan", token: "--aui-cyan", value: "#14b3f0" },
    ],
  },
];

export const typeScale = [
  { name: "2xl", token: "--aui-text-2xl", size: "24px", leading: "32px", usage: "Page title" },
  { name: "xl", token: "--aui-text-xl", size: "20px", leading: "28px", usage: "Section title" },
  { name: "lg", token: "--aui-text-lg", size: "16px", leading: "24px", usage: "Dialog title" },
  { name: "md", token: "--aui-text-md", size: "14px", leading: "20px", usage: "Emphasis, list heading" },
  { name: "base", token: "--aui-text-base", size: "13px", leading: "20px", usage: "Body, controls" },
  { name: "sm", token: "--aui-text-sm", size: "12px", leading: "16px", usage: "Metadata, menu description" },
  { name: "xs", token: "--aui-text-xs", size: "11px", leading: "16px", usage: "Labels, timestamps" },
];

export const radii = [
  { name: "Radius sm", token: "--aui-radius-sm", value: "5px", usage: "Chips, swatches, tiny controls" },
  { name: "Radius", token: "--aui-radius", value: "7px", usage: "Buttons, fields, rows" },
  { name: "Radius lg", token: "--aui-radius-lg", value: "10px", usage: "Cards, popovers, panels" },
];

export const shadows = [
  {
    name: "Shadow card",
    token: "--aui-shadow-card",
    value: "0 0 0 0.5px rgba(0,0,0,.06), 0 1px 1px -1px rgba(0,0,0,.1), 0 1px 2px 0 rgba(0,0,0,.05)",
    usage: "Resting surfaces: cards, fields, buttons",
  },
  {
    name: "Shadow popover",
    token: "--aui-shadow-popover",
    value: "0 0 0 0.5px rgba(0,0,0,.08), 0 8px 24px -6px rgba(0,0,0,.14), 0 2px 6px -2px rgba(0,0,0,.06)",
    usage: "Anything that floats above the page",
  },
];

export const spacingSteps = [
  { value: "2px", rem: "0.125rem", usage: "Within a pair: a count next to its icon" },
  { value: "4px", rem: "0.25rem", usage: "Icon to label in chips, between menu rows" },
  { value: "6px", rem: "0.375rem", usage: "Icon to label in buttons, between segments" },
  { value: "8px", rem: "0.5rem", usage: "Default gap between controls in a row" },
  { value: "12px", rem: "0.75rem", usage: "Padding inside rows and fields" },
  { value: "16px", rem: "1rem", usage: "Padding of cards and panels" },
  { value: "24px", rem: "1.5rem", usage: "Between sections of a page or dialog" },
];

export const controlHeights = [
  { name: "Small", value: "24px", usage: "Toolbars, chips, dense tables" },
  { name: "Medium", value: "28px", usage: "The default button and field" },
  { name: "Large", value: "32px", usage: "Forms and dialogs" },
];

export const easings = [
  {
    name: "Ease",
    token: "--aui-ease",
    value: "cubic-bezier(.22,1,.36,1)",
    note: "Everything that moves. Fast out, soft landing.",
  },
  {
    name: "Spring",
    token: "--aui-spring",
    value: "cubic-bezier(.34,1.56,.64,1)",
    note: "Only for a pop. Never for movement across the screen.",
  },
];

export const durations = [
  { name: "Instant", value: "120ms", usage: "Hover and press colors" },
  { name: "Quick", value: "160ms", usage: "Fades, a chevron turning" },
  { name: "Standard", value: "220ms", usage: "Menus opening, a highlight gliding" },
  { name: "Calm", value: "320ms", usage: "Larger morphs, a panel resizing" },
  { name: "Slow", value: "420ms", usage: "Entrances of lists, staggered 30–60ms" },
];

export const patterns = [
  { name: "Rise", className: "ds-motion-rise", note: "New content fades in from 4px below." },
  { name: "Pop", className: "ds-motion-pop", note: "Something chosen settles with a small overshoot." },
  { name: "Sheen", className: "ds-motion-sheen", note: "Loading: light sweeps across placeholders." },
  { name: "Twinkle", className: "ds-motion-twinkle", note: "An agent at work: its mark pulses." },
  { name: "Enter", className: "ds-enter ds-enter-bottom", note: "Panels fade in 4px from their anchor side." },
  { name: "Press", className: "ds-press", note: "Buttons and thumbs settle to 0.97 while held; disabled controls stay still." },
];

export const focusRules = [
  { name: "Color", value: "--aui-focus", note: "One ring everywhere, so a keyboard user always finds it." },
  { name: "Width", value: "2px solid", note: "Follows the control's own corners; no extra radius." },
  { name: "When", value: ":focus-visible", note: "Keyboard only, never on click or tap." },
  { name: "Outside", value: "offset 2px", note: "Buttons, links, switches, cards." },
  { name: "Inside", value: "offset -2px", note: "Rows and options in a scroller, cells." },
  { name: "Text fields", value: "none", note: "Typing already shows where you are." },
];

export const layers = [
  { name: "Modal", how: "top layer + ::backdrop", note: "Dialogs; the page behind is inert." },
  { name: "Overlays", how: "top layer", note: "Menus, popovers, tooltips, pickers." },
  { name: "Toasts", how: "position: fixed", note: "Above the page, below an open dialog." },
  { name: "Inside a component", how: "z-index 1–6", note: "Sticky heads, line numbers, a dragged thumb." },
  { name: "Page", how: "auto", note: "Everything else. No z-index." },
];