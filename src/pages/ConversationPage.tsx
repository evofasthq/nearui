import { createSignal, Index, onCleanup, Show } from "solid-js";
import { Page, Section, SpecRow } from "../components/docs/Doc";
import ChatComposer from "../components/chat-composer/ChatComposer";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "../components/conversation/Conversation";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
  copyText,
} from "../components/conversation/Message";
import { Copy, Refresh } from "../components/conversation/icons";

type DemoMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  streaming?: boolean;
  retryable?: boolean;
};

const INITIAL_MESSAGES: DemoMessage[] = [
  {
    id: "user-1",
    role: "user",
    text: "How do React hooks work? I keep reaching for useEffect for everything.",
  },
  {
    id: "assistant-1",
    role: "assistant",
    text: [
      "### What a hook is",
      "",
      "A hook lets a function component own state and lifecycle logic. `useState` holds a value, and `useEffect` runs work that must stay in sync with something outside the component.",
      "",
      "```tsx",
      "const [count, setCount] = useState(0);",
      "```",
      "",
      "### When to use an effect",
      "",
      "Reach for `useEffect` for external systems: network subscriptions, timers, and browser APIs. Values derived from state belong in the render body, not in an effect.",
      "",
      "- Keep hook calls at the top level.",
      "- Keep the dependency list honest.",
      "- Clean up whatever the effect starts.",
    ].join("\n"),
  },
  {
    id: "user-2",
    role: "user",
    text: "What does the cleanup version look like?",
  },
];

const RESPONSE = [
  "### The cleanup version",
  "",
  "Return a function from `useEffect`. React runs it before the next effect and once when the component unmounts.",
  "",
  "```tsx",
  "useEffect(() => {",
  "  const id = window.setInterval(sync, 5000);",
  "  return () => window.clearInterval(id);",
  "}, []);",
  "```",
  "",
  "Keep setup and cleanup in the same effect. If the effect opens a subscription, timer, or listener, the returned function should close it.",
].join("\n");

const TOOL_BUTTON =
  "ds-ring h-7 cursor-pointer rounded-md border border-control-border bg-surface px-3 text-base text-ink transition-colors duration-[var(--aui-duration-instant)] hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-45";

let sequence = INITIAL_MESSAGES.length;

function nextId(role: string) {
  sequence += 1;
  return `${role}-${sequence}`;
}

export default function ConversationPage() {
  const [draft, setDraft] = createSignal("");
  const [messages, setMessages] = createSignal<DemoMessage[]>(INITIAL_MESSAGES.map((message) => ({ ...message })));
  const [streaming, setStreaming] = createSignal<string | null>(null);
  const [status, setStatus] = createSignal("Transcript ready. Send a message to stream the next reply.");
  let timer: number | undefined;

  const lastMessage = () => messages()[messages().length - 1];
  const canReply = () => !streaming() && lastMessage()?.role === "user";

  function stopStream() {
    if (timer) window.clearInterval(timer);
    timer = undefined;
    const active = streaming();
    if (active) {
      setMessages((current) => current.map((message) => (message.id === active ? { ...message, streaming: false } : message)));
    }
    setStreaming(null);
  }

  function streamInto(id: string, text: string) {
    stopStream();
    const words = text.split(" ");
    let index = 0;
    setStreaming(id);
    setStatus("Streaming a reply...");
    setMessages((current) => current.map((message) => (message.id === id ? { ...message, text: "", streaming: true } : message)));
    timer = window.setInterval(() => {
      index += 1;
      const next = words.slice(0, index).join(" ");
      setMessages((current) => current.map((message) => (message.id === id ? { ...message, text: next } : message)));
      if (index >= words.length) {
        if (timer) window.clearInterval(timer);
        timer = undefined;
        setStreaming(null);
        setMessages((current) => current.map((message) => (message.id === id ? { ...message, streaming: false } : message)));
        setStatus("Reply complete. Scroll up to reveal the jump button.");
      }
    }, 30);
  }

  function appendAssistant() {
    const id = nextId("assistant");
    setMessages((current) => [...current, { id, role: "assistant", text: "", streaming: true, retryable: true }]);
    streamInto(id, RESPONSE);
  }

  function send(value: string) {
    const text = value.trim();
    if (!text) return;
    stopStream();
    setMessages((current) => [...current, { id: nextId("user"), role: "user", text }]);
    setDraft("");
    appendAssistant();
  }

  function streamReply() {
    if (!canReply()) return;
    appendAssistant();
  }

  function reset() {
    stopStream();
    setDraft("");
    setMessages(INITIAL_MESSAGES.map((message) => ({ ...message })));
    setStatus("Transcript reset.");
  }

  async function copyReply(value: string) {
    setStatus((await copyText(value)) ? "Copied assistant reply." : "Copy is blocked in this browser.");
  }

  onCleanup(() => {
    if (timer) window.clearInterval(timer);
  });

  return (
    <Page
      title="Conversation"
      lede="Keeps a transcript pinned to the newest turn and dissolves visible text into particles during scrolling and streaming."
    >
      <Section
        title="Live conversation"
        note="Send a message or stream the next reply. Visible text forms from particles at the live edge."
      >
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" class={TOOL_BUTTON} disabled={!canReply()} onClick={streamReply}>
            Stream reply
          </button>
          <button type="button" class={TOOL_BUTTON} onClick={reset}>
            Reset transcript
          </button>
        </div>

        <div class="overflow-hidden rounded-lg border border-border bg-surface">
          <div class="h-[430px]">
            <Conversation followKey={messages().length}>
              <ConversationContent>
                <Show
                  when={messages().length > 0}
                  fallback={<ConversationEmptyState />}
                >
                  <Index each={messages()}>
                    {(message) => (
                      <Message from={message().role}>
                        <MessageContent>
                          <MessageResponse streaming={message().streaming}>{message().text}</MessageResponse>
                        </MessageContent>
                        <Show when={message().role === "assistant" && !message().streaming}>
                          <MessageActions>
                            <MessageAction label="Copy reply" onClick={() => copyReply(message().text)}>
                              <Copy />
                            </MessageAction>
                            <Show when={message().retryable}>
                              <MessageAction label="Regenerate reply" onClick={() => streamInto(message().id, RESPONSE)}>
                                <Refresh />
                              </MessageAction>
                            </Show>
                          </MessageActions>
                        </Show>
                      </Message>
                    )}
                  </Index>
                </Show>
              </ConversationContent>
              <ConversationScrollButton />
            </Conversation>
          </div>
          <div class="border-t border-border p-3">
            <div class="mx-auto w-full max-w-[560px]">
              <ChatComposer
                value={draft()}
                onValueChange={setDraft}
                onSend={send}
                placeholder="Ask about hooks..."
                minLines={1}
                maxLines={3}
                tray={false}
              />
            </div>
          </div>
        </div>

        <p class="min-h-5 text-sm text-muted" aria-live="polite">
          {status()}
        </p>
      </Section>

      <Section title="Empty state" note="The first run says what to do next instead of leaving a blank pane.">
        <div class="h-56 overflow-hidden rounded-lg border border-border bg-surface">
          <Conversation>
            <ConversationContent>
              <ConversationEmptyState />
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
        </div>
      </Section>

      <Section title="Motion contract" note="Motion runs only while the transcript moves, then stops.">
        <div class="divide-y divide-border rounded-lg border border-border">
          <SpecRow label="Auto follow" value="30% of remaining distance per frame" />
          <SpecRow label="Text particles" value="sampled from visible text glyphs" />
          <SpecRow label="Grain life" value="0.45s to 0.8s, then removed" />
          <SpecRow label="Reduced motion" value="instant jump, no particles" />
        </div>
      </Section>

      <Section title="Props">
        <ul class="space-y-2 text-base text-ink">
          <li><code class="font-mono text-sm">autoScroll</code> defaults to true and follows new content while the reader is at the bottom.</li>
          <li><code class="font-mono text-sm">particles</code> defaults to true and dissolves visible text into particles.</li>
          <li><code class="font-mono text-sm">threshold</code> defaults to 40px and sets when the jump button appears.</li>
          <li><code class="font-mono text-sm">followKey</code> changes to reveal the latest turn after sending without moving focus.</li>
          <li><code class="font-mono text-sm">ConversationContent</code>, <code class="font-mono text-sm">ConversationEmptyState</code> and <code class="font-mono text-sm">ConversationScrollButton</code> compose the viewport.</li>
          <li><code class="font-mono text-sm">prefers-reduced-motion</code> disables the canvas and jumps directly to the newest turn.</li>
        </ul>
      </Section>
    </Page>
  );
}
