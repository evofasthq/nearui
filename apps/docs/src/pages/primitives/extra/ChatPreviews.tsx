import { For, createSignal, Show } from "solid-js";
import { CircleHelp, Copy, FolderOpen, LayoutDashboard, ListChecks, RotateCcw, Settings } from "@lucide/solid";
import { Page } from "../../../components/docs/Doc";
import { Avatar } from "../../../components/ui/avatar/Avatar";
import { Attachment, type AttachmentFile } from "../../../components/ui/attachment/Attachment";
import { Bubble } from "../../../components/ui/bubble/Bubble";
import { Button } from "../../../components/ui/button/Button";
import { IconButton } from "../../../components/ui/icon-button/IconButton";
import { Marker } from "../../../components/ui/marker/Marker";
import { Message } from "../../../components/ui/message/Message";
import { MessageScroller } from "../../../components/ui/message-scroller/MessageScroller";
import { Questionnaire } from "../../../components/ui/questionnaire/Questionnaire";
import { Sidebar } from "../../../components/ui/sidebar/Sidebar";
import { Trace } from "../../../components/ui/trace/Trace";

export function MessagePreview() {
  const [action, setAction] = createSignal("");

  return (
    <Page
      title="Message"
      lede="Author, avatar, timestamp and actions sit in one row, and long content wraps instead of widening the page."
    >
      <div class="grid gap-5">
        <Message
          role="assistant"
          author="Assistant"
          timestamp="09:41"
          avatar={<Avatar name="Assistant" size="sm" />}
          actions={
            <>
              <IconButton label="Copy sample message" size="sm" onClick={() => setAction("Copy action triggered in this sample.")}>
                <Copy size={14} aria-hidden="true" />
              </IconButton>
              <IconButton label="Regenerate sample message" size="sm" onClick={() => setAction("Regenerate action triggered in this sample.")}>
                <RotateCcw size={14} aria-hidden="true" />
              </IconButton>
            </>
          }
        >
          <p>
            This sample reply explains the next step. Words wrap on narrow screens, and a long token such as
            sample-reference-identifier-without-spaces stays inside the row.
          </p>
        </Message>

        <Message role="user" author="You" timestamp="09:42">
          <p>Show the same layout from the other side, with the avatar and actions aligned to the end.</p>
        </Message>
      </div>
      <p class="mt-3 min-h-4 text-sm text-muted" aria-live="polite">
        {action()}
      </p>
    </Page>
  );
}

export function BubblePreview() {
  return (
    <Page title="Bubble" lede="A short surface for one turn; the corner points back at its author.">
      <div class="grid gap-3">
        <div class="flex justify-start">
          <Bubble variant="assistant">The assistant bubble keeps a hairline border and points left.</Bubble>
        </div>
        <div class="flex justify-end">
          <Bubble variant="user">The user bubble uses the subtle surface and points right.</Bubble>
        </div>
        <div class="flex justify-center">
          <Bubble variant="system">A short system note can use the quiet variant.</Bubble>
        </div>
        <div class="flex justify-end">
          <Bubble variant="user" corner="start">
            An explicit corner still wins over the variant default.
          </Bubble>
        </div>
      </div>
    </Page>
  );
}

export function MessageScrollerPreview() {
  const [messages, setMessages] = createSignal([
    { id: 1, role: "assistant" as const, text: "Sample answer one: the thread starts here." },
    { id: 2, role: "user" as const, text: "Sample follow-up from the reader." },
    { id: 3, role: "assistant" as const, text: "Sample answer two adds a little more detail." },
    { id: 4, role: "user" as const, text: "Sample question about the wrapped layout." },
    { id: 5, role: "assistant" as const, text: "Sample answer three fills the initial view." },
  ]);
  let next = 6;

  return (
    <Page
      title="Message scroller"
      lede="New content follows the bottom while the reader is there; scroll away and a labelled button appears instead."
    >
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p class="text-sm text-muted">Sample thread</p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            const id = next++;
            setMessages((current) => [
              ...current,
              { id, role: "assistant" as const, text: `Sample message ${id - 5} appended to the thread.` },
            ]);
          }}
        >
          Add sample message
        </Button>
      </div>
      <div class="h-72 overflow-hidden rounded-lg border border-border bg-surface">
        <MessageScroller label="Sample message thread" class="h-full">
          <For each={messages()}>
            {(message) => (
              <div class={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <Bubble variant={message.role}>{message.text}</Bubble>
              </div>
            )}
          </For>
        </MessageScroller>
      </div>
    </Page>
  );
}

export function AttachmentPreview() {
  const [files, setFiles] = createSignal<AttachmentFile[]>([
    { id: "brief", name: "sample-brief.pdf", size: "182 KB" },
    { id: "chart", name: "sample-chart.png", size: "1.2 MB" },
    { id: "table", name: "sample-table.csv", size: "24 KB" },
  ]);

  return (
    <Page title="Attachment" lede="Each chip names the file, shows its size and picks an icon from its type. Removal has a specific label.">
      <Show when={files().length > 0} fallback={<p class="text-sm text-muted">All sample attachments removed.</p>}>
        <Attachment
          label="Sample attachments"
          files={files()}
          onRemove={(file) => setFiles((current) => current.filter((item) => item.id !== file.id))}
        />
      </Show>
    </Page>
  );
}

export function MarkerPreview() {
  return (
    <Page title="Marker" lede="A citation chip stays inline; linked markers take focus, unlinked markers still carry a full accessible label.">
      <p class="max-w-prose text-base leading-6 text-ink">
        The sample paragraph cites the token layer
        <Marker index={1} href="#page-top" label="Source 1: Design tokens" />
        and a second note
        <Marker index={2} href="#page-top" label="Source 2: Component conventions" />
        without shouting over the sentence. A plain footnote
        <Marker index="*" label="Sample footnote about the marker" />
        has no destination.
      </p>
    </Page>
  );
}

export function TracePreview() {
  return (
    <Page title="Trace" lede="A collapsible step list with a status icon, status text, and durations the caller measured.">
      <div class="grid gap-3">
        <Trace
          title="Sample execution trace"
          summary="3 steps, sample timings"
          defaultOpen
          steps={[
            { id: "read", label: "Read the request", status: "complete", duration: "12 ms" },
            {
              id: "search",
              label: "Search the sample index",
              status: "complete",
              duration: "340 ms",
              detail: "Two labelled sample documents matched.",
            },
            { id: "answer", label: "Compose the sample answer", status: "running" },
          ]}
        />
        <Trace
          title="Sample trace with a skipped step"
          summary="2 steps, sample timings"
          steps={[
            { id: "cache", label: "Read the cached sample result", status: "skipped" },
            { id: "retry", label: "Retry the sample request", status: "error", duration: "1.4 s" },
          ]}
        />
      </div>
    </Page>
  );
}

export function QuestionnairePreview() {
  const [submitted, setSubmitted] = createSignal<string>("");

  return (
    <Page
      title="Questionnaire"
      lede="Radio and checkbox groups use native inputs; send stays disabled until every required question has an answer."
    >
      <Questionnaire
        title="Sample check-in"
        description="Two sample questions show single and multiple selection."
        submitLabel="Send sample answers"
        validationMessage="Choose an option for every sample question before sending."
        questions={[
          {
            id: "channel",
            prompt: "Where should the sample report go?",
            options: [
              { value: "email", label: "Email", description: "A labelled sample destination." },
              { value: "inbox", label: "Workspace inbox", description: "Another labelled sample destination." },
              { value: "later", label: "Decide later" },
            ],
          },
          {
            id: "sections",
            prompt: "Which sample sections should it include?",
            description: "Select at least one section.",
            multiple: true,
            options: [
              { value: "summary", label: "Summary" },
              { value: "timeline", label: "Timeline" },
              { value: "appendix", label: "Appendix" },
            ],
          },
        ]}
        onSubmit={(answers) => {
          setSubmitted(
            `${Object.keys(answers).length} sample questions answered: ${Object.entries(answers)
              .map(([question, values]) => `${question} (${values.length})`)
              .join(", ")}.`,
          );
        }}
      />
      <p class="mt-3 min-h-4 text-sm text-muted" aria-live="polite">
        {submitted()}
      </p>
    </Page>
  );
}

export function SidebarPreview() {
  const [current, setCurrent] = createSignal("overview");

  const items = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard size={16} /> },
    { id: "runs", label: "Runs", icon: <ListChecks size={16} /> },
    { id: "files", label: "Files", icon: <FolderOpen size={16} /> },
  ];
  const account = [
    { id: "settings", label: "Settings", icon: <Settings size={16} /> },
    { id: "help", label: "Help", icon: <CircleHelp size={16} /> },
  ];

  return (
    <Page
      title="Sidebar"
      lede="Groups, a current marker that survives the icon-only rail, an aria-expanded toggle, and a drawer below the breakpoint."
    >
      <div class="flex min-h-96 flex-col overflow-hidden rounded-lg border border-border md:h-96 md:flex-row">
        <Sidebar
          class="shrink-0 md:h-full"
          label="Sample workspace navigation"
          title="Sample workspace"
          current={current()}
          groups={[
            {
              label: "Workspace",
              items: items.map((item) => ({ ...item, onSelect: () => setCurrent(item.id) })),
            },
            {
              label: "Account",
              items: account.map((item) => ({ ...item, onSelect: () => setCurrent(item.id) })),
            },
          ]}
        />
        <div class="min-w-0 flex-1 border-t border-border p-4 md:border-t-0 md:border-l">
          <p class="text-xs font-medium text-muted">Sample view</p>
          <p class="mt-1 text-md text-ink">{current()}</p>
          <p class="mt-2 text-sm text-muted">
            Collapse the rail to icons: the current item keeps its bar and aria-current. Narrow the window to use the
            drawer trigger.
          </p>
        </div>
      </div>
    </Page>
  );
}
