import { createSignal, For, onCleanup, Show } from "solid-js";
import type { ChainOfThoughtStep } from "@nearui/solid/reasoning";
import { ChainOfThought, Reasoning } from "@nearui/solid/reasoning";
import { ToolCall } from "@nearui/solid/tool-call";
import { Page, Section, SpecRow } from "../components/docs/Doc";
import ChatComposer, { type ComposerAttachment } from "@nearui/solid/chat-composer";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@nearui/solid/conversation";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageAttachments,
  MessageContent,
  MessageResponse,
  copyText,
  type MessageAttachment,
} from "@nearui/solid/conversation";
import { Copy, Refresh } from "../components/conversation/icons";

type DemoMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  streaming?: boolean;
  retryable?: boolean;
  attachments?: MessageAttachment[];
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

const ACTIVITY_REASONING =
  "I should inspect the request first, then confirm the component contract and its consumers before making a change. The final pass should cover the streaming and completed states.";

const ACTIVITY_STEP_CONTENT: ChainOfThoughtStep[] = [
  {
    id: "inspect",
    title: "Inspect the request",
    description: "Identify the files and behavior involved.",
    searchResults: ["ConversationPage.tsx", "Reasoning.tsx"],
    details: <p>Trace the current props and check the consumer before changing the UI.</p>,
  },
  {
    id: "implement",
    title: "Update the components",
    description: "Keep status and content synchronized as tokens arrive.",
    details: <p>Render incremental reasoning, ordered steps, and a tool result.</p>,
  },
  {
    id: "verify",
    title: "Verify the result",
    description: "Check active and completed states.",
  },
];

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
  const [activityPhase, setActivityPhase] = createSignal<"reasoning" | "steps" | "tool" | "response" | "done">("done");
  const [activityText, setActivityText] = createSignal("");
  const [activityStepProgress, setActivityStepProgress] = createSignal(0);
  const [activityMessage, setActivityMessage] = createSignal<string>();
  const [activityMessages, setActivityMessages] = createSignal<Set<string>>(new Set());
  let timer: number | undefined;

  const lastMessage = () => messages()[messages().length - 1];
  const canReply = () => !streaming() && lastMessage()?.role === "user";

  function stopStream() {
    window.clearTimeout(timer);
    timer = undefined;
    const active = streaming();
    if (active) {
      setMessages((current) => current.map((message) => message.id === active ? { ...message, streaming: false } : message));
    }
    setStreaming(null);
    setActivityPhase("done");
  }

  function streamInto(id: string, text: string) {
    stopStream();
    setActivityMessage(id);
    setActivityMessages((previous) => new Set([...previous, id]));
    setActivityText("");
    setActivityStepProgress(0);
    setActivityPhase("reasoning");
    setStreaming(id);
    setStatus("Streaming reasoning...");
    setMessages((current) => current.map((message) => message.id === id ? { ...message, text: "", streaming: true } : message));

    let position = 0;
    const words = text.split(" ");
    let word = 0;
    const tick = () => {
      if (activityPhase() === "reasoning") {
        position = Math.min(position + 3, ACTIVITY_REASONING.length);
        setActivityText(ACTIVITY_REASONING.slice(0, position));
        if (position === ACTIVITY_REASONING.length) {
          setActivityPhase("steps");
          setStatus("Working through steps...");
          timer = window.setTimeout(tick, 650);
        } else timer = window.setTimeout(tick, 30);
      } else if (activityPhase() === "steps") {
        const next = activityStepProgress() + 1;
        setActivityStepProgress(next);
        if (next === ACTIVITY_STEP_CONTENT.length) {
          setActivityPhase("tool");
          setStatus("Running tool...");
          timer = window.setTimeout(tick, 800);
        } else timer = window.setTimeout(tick, 650);
      } else if (activityPhase() === "tool") {
        setActivityPhase("response");
        setStatus("Streaming a reply...");
        timer = window.setTimeout(tick, 30);
      } else if (activityPhase() === "response") {
        word += 1;
        const next = words.slice(0, word).join(" ");
        setMessages((current) => current.map((message) => message.id === id ? { ...message, text: next } : message));
        if (word < words.length) timer = window.setTimeout(tick, 30);
        else {
          timer = undefined;
          setActivityPhase("done");
          setStreaming(null);
          setMessages((current) => current.map((message) => message.id === id ? { ...message, streaming: false } : message));
          setStatus("Reply complete. Scroll up to reveal the jump button.");
        }
      }
    };
    timer = window.setTimeout(tick, 30);
  }

  function appendAssistant() {
    const id = nextId("assistant");
    setMessages((current) => [...current, { id, role: "assistant", text: "", streaming: true, retryable: true }]);
    streamInto(id, RESPONSE);
  }

  function send(value: string, attachments: ComposerAttachment[]) {
    const text = value.trim();
    if (!text && attachments.length === 0) return;
    stopStream();
    setMessages((current) => [...current, {
      id: nextId("user"),
      role: "user",
      text,
      attachments: attachments.map((file) => ({
        id: file.id,
        name: file.name,
        meta: [file.size, file.kind].filter(Boolean).join(" · ") || undefined,
        kind: file.kind,
        src: file.preview,
      })),
    }]);
    setDraft("");
    setStatus(
      attachments.length > 0
        ? `Sent with ${attachments.map((file) => file.name).join(", ")}. Streaming a reply...`
        : "Sent. Streaming a reply...",
    );
    appendAssistant();
  }

  function streamReply() {
    if (!canReply()) return;
    appendAssistant();
  }

  function reset() {
    stopStream();
    setActivityMessage(undefined);
    setActivityMessages(new Set<string>());
    setDraft("");
    setMessages(INITIAL_MESSAGES.map((message) => ({ ...message })));
    setStatus("Transcript reset.");
  }
  async function copyReply(value: string) {
    setStatus((await copyText(value)) ? "Copied assistant reply." : "Copy is blocked in this browser.");
  }


  const activitySteps = (id: string) =>
    ACTIVITY_STEP_CONTENT.map((step, index) => ({
      ...step,
      status: id !== activityMessage() || index < activityStepProgress() ? "complete" as const
        : index === activityStepProgress() && activityPhase() === "steps" ? "active" as const
          : "pending" as const,
    }));

  onCleanup(() => window.clearTimeout(timer));

  return (
    <Page
      title="Conversation"
      lede="Keeps a transcript pinned to the newest turn and animates response text into particles during streaming."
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
                  <For each={messages()} keyed={false}>
                    {(message) => (
                      <Message from={message().role}>
                        <Show when={activityMessages().has(message().id)}>
                          <div class="mb-4 space-y-3">
                            <Reasoning isStreaming={activityMessage() === message().id && activityPhase() === "reasoning"}>
                              <p class="m-0 text-base text-muted">{activityMessage() === message().id ? activityText() : ACTIVITY_REASONING}</p>
                            </Reasoning>
                            <Show when={activityMessage() !== message().id || activityPhase() !== "reasoning"}>
                              <ChainOfThought defaultOpen steps={activitySteps(message().id)}
                                status={activityMessage() === message().id && activityPhase() === "steps" ? "streaming" : "completed"} />
                            </Show>
                            <Show when={activityMessage() !== message().id || ["tool", "response", "done"].includes(activityPhase())}>
                              <ToolCall name="read_file" title="Read conversation component" description="Simulated tool call"
                                status={activityMessage() === message().id && activityPhase() === "tool" ? "running" : "success"}
                                input={{ path: "src/components/conversation/Conversation.tsx" }}
                                output={activityMessage() !== message().id || activityPhase() !== "tool" ? "Conversation viewport and streaming response inspected." : undefined} />
                            </Show>
                          </div>
                        </Show>
                        <Show when={message().attachments?.length}>
                          <MessageAttachments attachments={message().attachments!} />
                        </Show>
                        <Show when={message().text}>
                          <MessageContent>
                            <MessageResponse streaming={message().streaming && activityPhase() === "response"}>{message().text}</MessageResponse>
                          </MessageContent>
                        </Show>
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
                  </For>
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

      <Section title="Motion contract" note="Particles run during response generation, then stop.">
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
          <li><code class="font-mono text-sm">particles</code> defaults to true and animates text during response generation.</li>
          <li><code class="font-mono text-sm">threshold</code> defaults to 40px and sets when the jump button appears.</li>
          <li><code class="font-mono text-sm">followKey</code> changes to reveal the latest turn after sending without moving focus.</li>
          <li><code class="font-mono text-sm">ConversationContent</code>, <code class="font-mono text-sm">ConversationEmptyState</code> and <code class="font-mono text-sm">ConversationScrollButton</code> compose the viewport.</li>
          <li><code class="font-mono text-sm">prefers-reduced-motion</code> disables the canvas and jumps directly to the newest turn.</li>
        </ul>
      </Section>
    </Page>
  );
}
