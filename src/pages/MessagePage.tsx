import { createSignal } from "solid-js";
import { Page, Section } from "../components/docs/Doc";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageAttachments,
  MessageContent,
  MessageResponse,
  copyText,
} from "../components/conversation/Message";
import { Copy } from "../components/conversation/icons";

const RESPONSE = [
  "### A small ruleset",
  "",
  "Hooks are functions that let a function component keep state and lifecycle logic close to the render that uses it.",
  "",
  "```tsx",
  "const [open, setOpen] = useState(false);",
  "```",
  "",
  "- `useState` holds local state.",
  "- `useEffect` syncs with external systems.",
  "- `useMemo` caches an expensive calculation.",
].join("\n");

const STREAMING = [
  "### The cleanup version",
  "",
  "Return a function from `useEffect`. React runs it before the next effect and once when the component unmounts.",
].join("\n");

const ATTACHMENTS = [
  { id: "notes", name: "hooks-notes.md", meta: "Sample attachment", kind: "file" as const },
];

export default function MessagePage() {
  const [status, setStatus] = createSignal("Copy an action to check the message controls.");

  async function copy(value: string) {
    setStatus((await copyText(value)) ? "Copied the assistant reply." : "Copy is blocked in this browser.");
  }

  return (
    <Page
      title="Message"
      lede="A message set with distinct roles, a response renderer for short Markdown, hover actions, attachments, and a live caret while text streams."
    >
      <Section title="Roles" note="User messages sit in a secondary bubble. Assistant messages use the full column. System notes stay quiet.">
        <div class="space-y-6 rounded-lg border border-border bg-surface p-5">
          <Message from="user">
            <MessageContent>How should I structure the hook cleanup?</MessageContent>
          </Message>
          <Message from="assistant">
            <MessageContent>
              <MessageResponse>{RESPONSE}</MessageResponse>
            </MessageContent>
          </Message>
          <Message from="system">
            <MessageContent>Conversation started just now.</MessageContent>
          </Message>
        </div>
      </Section>

      <Section title="Actions" note="Message actions are a real group for keyboard and screen readers. They appear on focus or hover and stay visible on touch.">
        <div class="rounded-lg border border-border bg-surface p-5">
          <Message from="assistant">
            <MessageContent>
              <MessageResponse>{RESPONSE}</MessageResponse>
            </MessageContent>
            <MessageActions persistent>
              <MessageAction label="Copy reply" onClick={() => copy(RESPONSE)}>
                <Copy />
              </MessageAction>
            </MessageActions>
          </Message>
        </div>
        <p class="min-h-5 text-sm text-muted" aria-live="polite">{status()}</p>
      </Section>

      <Section title="Attachments" note="Files sit next to the bubble, with the name and a short label. Images use a fixed 72px frame.">
        <div class="rounded-lg border border-border bg-surface p-5">
          <Message from="user">
            <MessageAttachments attachments={ATTACHMENTS} />
            <MessageContent>Here are my notes before the refactor.</MessageContent>
          </Message>
        </div>
      </Section>

      <Section title="Streaming" note="The caret marks the live edge. It stops blinking when the message completes and is static under reduced motion.">
        <div class="rounded-lg border border-border bg-surface p-5">
          <Message from="assistant">
            <MessageContent>
              <MessageResponse streaming>{STREAMING}</MessageResponse>
            </MessageContent>
          </Message>
        </div>
      </Section>

      <Section title="Props">
        <ul class="space-y-2 text-base text-ink">
          <li><code class="font-mono text-sm">Message from</code> accepts user, assistant, or system.</li>
          <li><code class="font-mono text-sm">MessageContent</code> wraps the message body and handles the user bubble.</li>
          <li><code class="font-mono text-sm">MessageResponse</code> renders headings, lists, inline code, fenced code, and the streaming caret.</li>
          <li><code class="font-mono text-sm">MessageActions</code> / <code class="font-mono text-sm">MessageAction</code> compose labelled icon controls.</li>
          <li><code class="font-mono text-sm">MessageAttachments</code> takes files and optional images with a name, meta line, and alt text.</li>
        </ul>
      </Section>
    </Page>
  );
}
