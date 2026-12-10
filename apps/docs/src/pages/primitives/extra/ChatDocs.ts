import type { ComponentDoc } from "../componentDocs";

export const chatDocs: Record<string, ComponentDoc> = {
  message: {
    dependencies: ["solid-js"],
    props: [
      { name: "role", type: '"user" | "assistant"', description: "Which side the row sits on and which label is announced." },
      { name: "author", type: "string", description: "Visible author name, also used by the fallback avatar initial." },
      { name: "timestamp", type: "string", description: "Short time or date shown beside the author." },
      { name: "avatar", type: "JSX.Element", description: "Avatar slot; a round initial is drawn when omitted." },
      { name: "actions", type: "JSX.Element", description: "Message action buttons, grouped and labelled for assistive technology." },
      { name: "children", type: "JSX.Element", description: "Message body. Long tokens and URLs wrap at the row width." },
      { name: "class", type: "string", description: "Additional row classes." },
    ],
    notes: ["The avatar slot is decorative beside a visible author name; supplied avatars keep their own accessible name."],
  },
  bubble: {
    dependencies: ["solid-js"],
    props: [
      { name: "variant", type: '"user" | "assistant" | "system"', default: '"assistant"', description: "Surface treatment for the turn." },
      {
        name: "corner",
        type: '"start" | "end" | "none"',
        default: "Variant-dependent",
        description: "Bottom corner that squares toward the author: end for user, start for assistant, none for system.",
      },
      { name: "children", type: "JSX.Element", description: "Bubble content." },
      { name: "class", type: "string", description: "Additional bubble classes, such as a maximum width." },
    ],
    notes: ["The bubble is presentational; pairing and alignment are left to the surrounding flex row."],
  },
  "message-scroller": {
    dependencies: ["solid-js", "lucide-solid (ArrowDown)"],
    props: [
      { name: "children", type: "JSX.Element", description: "Message rows placed inside the scrolling content column." },
      { name: "label", type: "string", default: '"Messages"', description: "Accessible name of the keyboard-scrollable region." },
      { name: "autoScroll", type: "boolean", default: "true", description: "Follow appended content while the reader is at the bottom." },
      { name: "threshold", type: "number", default: "32", description: "Distance from the bottom, in pixels, that still counts as at the bottom." },
      { name: "followKey", type: "unknown", description: "Change this value to jump to the newest content." },
      { name: "class", type: "string", description: "Additional root classes; the parent supplies a height." },
    ],
    notes: [
      "The scroll-to-bottom button is labelled with the pending count and appears only when the reader has scrolled away.",
      "New children are announced politely through a separate live region; smooth scrolling becomes instant under prefers-reduced-motion.",
    ],
  },
  attachment: {
    dependencies: ["solid-js", "lucide-solid (file and paperclip icons)"],
    props: [
      { name: "files", type: "AttachmentFile[]", description: "Chips to render; each file has an id, name, optional size, kind and MIME type." },
      { name: "label", type: "string", default: '"Attachments"', description: "Accessible name of the chip list." },
      { name: "onRemove", type: "(file: AttachmentFile) => void", description: "Removes a chip; the button is hidden when omitted." },
      { name: "class", type: "string", description: "Additional list classes." },
    ],
    notes: [
      "The icon comes from the explicit kind, then the MIME type, then the filename extension, falling back to a paperclip.",
      "Each remove button is named \"Remove <filename>\" unless the file supplies removeLabel.",
    ],
  },
  marker: {
    dependencies: ["solid-js"],
    props: [
      { name: "label", type: "string", description: "Full accessible name of the citation or reference." },
      { name: "href", type: "string", description: "Turns the marker into a link when supplied." },
      { name: "index", type: "string | number", description: "Visible marker label when no children are provided." },
      { name: "children", type: "JSX.Element", description: "Custom visible marker content." },
      { name: "class", type: "string", description: "Additional superscript classes." },
    ],
    notes: ["Unlinked markers expose their label through visually hidden text, so every marker has an accessible name."],
  },
  trace: {
    dependencies: ["solid-js", "lucide-solid (status and chevron icons)", "../collapsible/Collapsible"],
    props: [
      { name: "steps", type: "TraceStep[]", description: "Ordered execution steps with label, status and optional detail and duration." },
      { name: "title", type: "string", default: '"Execution trace"', description: "Trigger label." },
      { name: "summary", type: "string", description: "Caller-supplied summary shown beside the title, such as total duration." },
      { name: "defaultOpen", type: "boolean", default: "false", description: "Expands the step list on first render." },
      { name: "class", type: "string", description: "Additional root classes." },
    ],
    notes: [
      "The component never measures time; durations are display strings supplied with each step.",
      "Status text is visible beside its icon, and the running icon stops spinning under prefers-reduced-motion.",
    ],
  },
  questionnaire: {
    dependencies: ["solid-js", "../button/Button", "../checkbox/Checkbox", "../radio/Radio"],
    props: [
      { name: "title", type: "string", description: "Form title and accessible name." },
      { name: "description", type: "string", description: "Supporting text under the title." },
      { name: "questions", type: "QuestionnaireQuestion[]", description: "Prompts with options; multiple renders checkboxes, otherwise radios." },
      { name: "submitLabel", type: "string", default: '"Send answers"', description: "Submit button text." },
      { name: "validationMessage", type: "string", description: "Message shown while a required question is still unanswered after interaction." },
      { name: "onSubmit", type: "(answers: Record<string, string[]>) => void", description: "Receives selected option values grouped by question id." },
      { name: "class", type: "string", description: "Additional form classes." },
    ],
    notes: [
      "Questions are required by default; set required to false for optional prompts.",
      "Native radio and checkbox groups keep arrow-key and space behavior, and submit stays disabled until every required question has an answer.",
    ],
  },
  sidebar: {
    dependencies: ["solid-js", "lucide-solid (Menu, PanelLeftClose, PanelLeftOpen, X)"],
    props: [
      { name: "groups", type: "SidebarGroup[]", description: "Labelled groups of navigation items." },
      { name: "current", type: "string", description: "Id of the current item; it keeps aria-current and a visible marker." },
      { name: "label", type: "string", description: "Accessible name of the navigation landmark." },
      { name: "title", type: "string", description: "Visible rail title; falls back to the label." },
      { name: "collapsed", type: "boolean", description: "Controlled icon-only state when supplied." },
      { name: "defaultCollapsed", type: "boolean", default: "false", description: "Initial icon-only state for uncontrolled usage." },
      { name: "onCollapsedChange", type: "(collapsed: boolean) => void", description: "Called when the rail toggles." },
      { name: "footer", type: "JSX.Element", description: "Optional pinned footer content." },
      { name: "class", type: "string", description: "Additional root classes." },
    ],
    notes: [
      "Below the 768px breakpoint the rail becomes a drawer with a backdrop, Escape handling, focus trapping and focus return to the trigger.",
      "The current marker and aria-current survive the icon-only rail; every item has a 44px minimum touch target.",
      "Items render as anchors when href is set and as buttons otherwise; both collapse and drawer triggers use aria-expanded.",
    ],
  },
};
