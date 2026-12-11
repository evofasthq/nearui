import {
  createEffect,
  createSignal,
  createUniqueId,
  For,
  onCleanup,
  onFlush,
  onSettled,
  Show,
} from "solid-js";
import "./chat-composer.css";
import Menu from "./Menu";
import type {
  ComposerApp,
  ComposerApproval,
  ComposerAttachment,
  ComposerFolder,
  ComposerGoal,
  ComposerMenuSection,
  ComposerModel,
} from "./types";

export type {
  ComposerApp,
  ComposerApproval,
  ComposerAttachment,
  ComposerFolder,
  ComposerGoal,
  ComposerMenuSection,
  ComposerModel,
} from "./types";
import {
  ApprovalFull,
  ArrowUp,
  Check,
  Chevron,
  ClaudeMark,
  ClickUpMark,
  Close,
  CircleCheck,
  DocPdf,
  DocDraw,
  DocImage,
  Folder,
  FolderBrand,
  FolderSync,
  Gavel,
  GmailMark,
  Goal,
  GptMark,
  Mic,
  Paperclip,
  Plan,
  Plus,
  Skill,
  SlackMark,
  Sparkle,
} from "./icons";

export type ChatComposerProps = {
  class?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  /** Called on submit with the draft text and its attachments, empty text included. */
  onSend?: (value: string, attachments: ComposerAttachment[]) => void;
  placeholder?: string;
  minLines?: number;
  maxLines?: number;

  models?: ComposerModel[];
  model?: string;
  onModelChange?: (id: string) => void;

  approvals?: ComposerApproval[];
  approval?: string;
  onApprovalChange?: (id: string) => void;

  folders?: ComposerFolder[];
  folder?: string | null;
  onFolderChange?: (id: string | null) => void;

  apps?: ComposerApp[];
  connectedApps?: string[];
  onConnectedAppsChange?: (ids: string[]) => void;

  addSections?: ComposerMenuSection[];
  onAddSelect?: (id: string) => void;

  /** Files attached to the draft, rendered above the textarea. */
  attachments?: ComposerAttachment[];
  onAttachmentsChange?: (attachments: ComposerAttachment[]) => void;

  /** Goals the assistant keeps working toward, rendered as a tray below the draft. */
  goals?: ComposerGoal[];
  onGoalsChange?: (goals: ComposerGoal[]) => void;

  planMode?: boolean;
  onPlanModeChange?: (planMode: boolean) => void;

  /** Mic state. The transcript drives the live "heard" draft, as in the original demo. */
  recording?: boolean;
  transcript?: string;
  onRecordingChange?: (recording: boolean) => void;
  onDiscardRecording?: () => void;
  onUseRecording?: () => void;

  tray?: boolean;
  approvalDocsHref?: string;

  /** Extra classes for the composer body, the element that receives drops. */
  bodyClass?: string;
  /** Extra classes for the plan-mode banner. */
  planClass?: string;
  /** Extra classes for the attachment strip. */
  attachmentsClass?: string;
  /** Extra classes for the draft field wrapper. */
  fieldClass?: string;
  /** Extra classes for the editor textarea. */
  inputClass?: string;
  /** Extra classes for the toolbar row. */
  toolsClass?: string;
  /** Extra classes for the goals tray. */
  goalsClass?: string;
  /** Extra classes for the footer row (folder and apps). */
  footClass?: string;
  /** Extra classes for the drag-and-drop overlay. */
  dropClass?: string;
  /** Extra classes for the popover menus the composer opens. */
  menuClass?: string;
};

const TRACE_BARS = 16;

// The footer hint and the field description state the same contract; the spec
// documents it. Without `onSend`, Enter does nothing, so only the newline
// shortcut is described.
const ENTER_HINT = "Enter to send, Shift+Enter for a new line.";
const NEWLINE_HINT = "Shift+Enter for a new line.";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

function hasFiles(event: DragEvent) {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

const defaultModels: ComposerModel[] = [
  { id: "auto", name: "Auto" },
  { id: "claude-fable-5.1", name: "Claude Fable 5.1", logo: ClaudeMark },
  { id: "claude-opus-5.5", name: "Claude Opus 5.5", logo: ClaudeMark },
  { id: "claude-sonnet-5.5", name: "Claude Sonnet 5.5", logo: ClaudeMark },
  { id: "claude-haiku-5.5", name: "Claude Haiku 5.5", logo: ClaudeMark },
  { id: "gpt-5", name: "GPT-5", logo: GptMark },
  { id: "gpt-5-mini", name: "GPT-5 mini", logo: GptMark },
];

const defaultApprovals: ComposerApproval[] = [
  {
    id: "request",
    name: "Request approval",
    description: "Always ask before editing outside files or using the internet",
    icon: Gavel,
  },
  {
    id: "approve-for-me",
    name: "Approve for me",
    description: "Only ask for potentially unsafe actions",
    icon: CircleCheck,
  },
  {
    id: "full-access",
    name: "Full access",
    description: "Unrestricted access to the internet and all files on your computer",
    icon: ApprovalFull,
  },
];

const defaultFolders: ComposerFolder[] = [
  { id: "q3-campaign", name: "Q3 Campaign" },
  { id: "brand-assets", name: "Brand assets" },
  { id: "hiring", name: "Hiring" },
  { id: "research", name: "Research" },
];

const defaultApps: ComposerApp[] = [
  { id: "gmail", name: "Gmail", logo: GmailMark },
  { id: "slack", name: "Slack", logo: SlackMark },
  { id: "clickup", name: "ClickUp", logo: ClickUpMark },
];

const defaultAddSections: ComposerMenuSection[] = [
  {
    title: "Add",
    rows: [
      { id: "files", label: "Files and folders", icon: <Paperclip /> },
      { id: "claude", label: "Attach Claude", icon: <ClaudeMark /> },
      {
        id: "folder",
        label: "Work in a folder",
        description: "Choose a folder for this chat",
        icon: <FolderSync />,
      },
      {
        id: "goal",
        label: "Goal",
        description: "Set a goal to keep working toward",
        icon: <Goal />,
      },
      {
        id: "plan",
        label: "Plan mode",
        description: "Research and propose a plan first",
        icon: <Plan />,
        checked: false,
      },
      { id: "skill", label: "Record a skill", icon: <Skill /> },
      { id: "draw", label: "Draw", description: "Sketch a drawing", icon: <DocDraw /> },
    ],
  },
  {
    title: "Plugins",
    rows: [
      {
        id: "documents",
        label: "Documents",
        description: "Create and edit documents",
        icon: <DocDraw />,
      },
      { id: "pdf", label: "PDF", description: "Read, create and verify PDFs", icon: <DocPdf /> },
    ],
  },
];

type MenuId = "add" | "approval" | "model" | "folder" | "apps";

export default function ChatComposer(props: ChatComposerProps) {
  let rootEl: HTMLDivElement | undefined;
  let visibleInput: HTMLTextAreaElement | undefined;
  let mirrorEl: HTMLTextAreaElement | undefined;
  let draftEl: HTMLDivElement | undefined;
  let modelBtn: HTMLButtonElement | undefined;
  const triggerEls: Partial<Record<MenuId, HTMLButtonElement>> = {};

  const [inner, setInner] = createSignal("");
  const [lines, setLines] = createSignal(props.minLines ?? 2);
  const [openMenu, setOpenMenu] = createSignal<MenuId | null>(null);
  const [morph, setMorph] = createSignal<"model" | "approval" | null>(null);
  const [heard, setHeard] = createSignal("");
  const [levels, setLevels] = createSignal<number[]>(Array.from({ length: TRACE_BARS }, () => 0));
  const [innerModel, setInnerModel] = createSignal(defaultModels[0]!.id);
  const [innerApproval, setInnerApproval] = createSignal(defaultApprovals[0]!.id);
  const [innerFolder, setInnerFolder] = createSignal<string | null>(null);
  const [innerApps, setInnerApps] = createSignal<string[]>(["gmail"]);
  const [innerPlan, setInnerPlan] = createSignal(false);
  const [innerAttachments, setInnerAttachments] = createSignal<ComposerAttachment[]>([]);
  const [innerGoals, setInnerGoals] = createSignal<ComposerGoal[]>([]);
  const [goalForm, setGoalForm] = createSignal(false);
  const [goalDraft, setGoalDraft] = createSignal("");
  const [dragging, setDragging] = createSignal(false);
  let fileInput: HTMLInputElement | undefined;
  let goalInput: HTMLInputElement | undefined;
  let goalAddBtn: HTMLButtonElement | undefined;
  const hintId = `ccc-hint-${createUniqueId()}`;
  let attachSeq = 0;
  let goalSeq = 0;
  let dragDepth = 0;
  const objectUrls = new Set<string>();

  onCleanup(() => {
    for (const url of objectUrls) URL.revokeObjectURL(url);
    objectUrls.clear();
  });

  const models = () => props.models ?? defaultModels;
  const approvals = () => props.approvals ?? defaultApprovals;
  const folders = () => props.folders ?? defaultFolders;
  const apps = () => props.apps ?? defaultApps;
  const attachments = () => props.attachments ?? innerAttachments();
  const goals = () => props.goals ?? innerGoals();
  const planOn = () => props.planMode ?? innerPlan();
  const addSections = () =>
    (props.addSections ?? defaultAddSections).map((section) => ({
      ...section,
      rows: section.rows.map((row) => {
        if (row.id === "plan") return { ...row, checked: planOn() };
        if (row.id === "goal") return { ...row, checked: goals().length > 0 };
        return row;
      }),
    }));

  const value = () => props.value ?? inner();
  const setValue = (next: string) => {
    if (props.value === undefined) setInner(next);
    props.onValueChange?.(next);
  };
  const modelId = () => props.model ?? innerModel();
  const approvalId = () => props.approval ?? innerApproval();
  const folderId = () => (props.folder !== undefined ? props.folder : innerFolder());
  const connectedApps = () => props.connectedApps ?? innerApps();

  const currentModel = () => models().find((m) => m.id === modelId()) ?? models()[0]!;
  const currentApproval = () => approvals().find((a) => a.id === approvalId()) ?? approvals()[0]!;
  const currentFolder = () => folders().find((f) => f.id === folderId()) ?? null;
  const sendDisabled = () =>
    props.onSend === undefined || (value().trim().length === 0 && attachments().length === 0);

  const minLines = () => props.minLines ?? 2;
  const maxLines = () => props.maxLines ?? 4;

  // Autosize: mirror textarea at the same width, clamp to [minLines, maxLines].
  // Text/recording arrive from the effect compute below (or the resize observer
  // via the last measured snapshot) so the apply phase never reads a signal.
  function measureLines(text: string, taken: boolean | undefined) {
    const input = visibleInput;
    const mirror = mirrorEl;
    if (!input || !mirror) return;
    mirror.value = text;
    mirror.style.width = `${input.offsetWidth}px`;
    const content = Math.max(mirror.scrollHeight, taken ? (draftEl?.scrollHeight ?? 0) : 0);
    const lineHeight = parseFloat(getComputedStyle(input).lineHeight) || 1;
    setLines(Math.min(maxLines(), Math.max(minLines(), Math.round(content / lineHeight))));
  }

  let lastMeasured = { text: "", recording: undefined as boolean | undefined };
  createEffect(
    () => ({ text: value(), recording: props.recording }),
    ({ text, recording }) => {
      lastMeasured = { text, recording };
      measureLines(text, recording);
    },
  );

  // Re-measure when the composer narrows or widens (rotation, split view),
  // otherwise the draft keeps the line count from its old width.
  onSettled(() => {
    const input = visibleInput;
    if (!input || typeof ResizeObserver === "undefined") return;
    let lastWidth = input.offsetWidth;
    const observer = new ResizeObserver(() => {
      const width = input.offsetWidth;
      if (Math.abs(width - lastWidth) < 0.5) return;
      lastWidth = width;
      measureLines(lastMeasured.text, lastMeasured.recording);
    });
    observer.observe(input);
    return () => observer.disconnect();
  });

  // Recording: reveal transcript word by word (320ms) and feed the trace (120ms).
  createEffect(
    () => ({ recording: props.recording, transcript: props.transcript ?? "" }),
    ({ recording, transcript }) => {
    if (!recording) {
      setHeard("");
      setLevels(Array.from({ length: TRACE_BARS }, () => 0));
      return;
    }
    const words = transcript.split(/\s+/).filter(Boolean);
    let shown = 0;
    setHeard("");
    const wordTimer = setInterval(() => {
      shown = Math.min(words.length, shown + 1);
      setHeard(words.slice(0, shown).join(" "));
    }, 320);
    const levelTimer = setInterval(() => {
      const next =
        shown < words.length && Math.random() > 0.3 ? 0.3 + Math.random() * 0.7 : 0;
      setLevels((prev) => [...prev.slice(1), next]);
    }, 120);
    return () => {
      clearInterval(wordTimer);
      clearInterval(levelTimer);
    };
    },
  );

  // Model swap: morph the face and animate the button width (460ms).
  let lastModel: string | undefined;
  createEffect(
    () => currentModel().id,
    (id, previous) => {
    if (previous === undefined || lastModel === undefined) {
      lastModel = id;
      return;
    }
    if (lastModel === id) return;
    lastModel = id;
    setMorph("model");
    const timer = setTimeout(() => setMorph(null), 520);
    const cleanupMorph = () => clearTimeout(timer);

    const button = modelBtn;
    if (!button) return;
    const width = button.offsetWidth;
    if (lastModelWidth && Math.abs(lastModelWidth - width) >= 0.5) {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        button.animate([{ width: `${lastModelWidth}px` }, { width: `${width}px` }], {
          duration: 460,
          easing: "cubic-bezier(0.25, 1, 0.5, 1)",
        });
      }
    }
    lastModelWidth = width;
    return cleanupMorph;
    },
  );
  let lastModelWidth = 0;

  createEffect(
    () => currentApproval().id,
    (id, previous) => {
      if (previous === undefined || lastApproval === undefined) {
        lastApproval = id;
        return;
      }
      if (lastApproval === id) return;
      lastApproval = id;
      setMorph("approval");
      const timer = setTimeout(() => setMorph(null), 520);
      return () => clearTimeout(timer);
    },
  );
  let lastApproval: string | undefined;

  function send() {
    if (sendDisabled()) return;
    props.onSend?.(value(), attachments());
    setValue("");
    commitAttachments([]);
    visibleInput?.focus();
  }

  function setPlanMode(next: boolean) {
    if (props.planMode === undefined) setInnerPlan(next);
    props.onPlanModeChange?.(next);
  }

  function commitAttachments(next: ComposerAttachment[]) {
    if (props.attachments === undefined) setInnerAttachments(next);
    props.onAttachmentsChange?.(next);
  }

  function onFilesPicked(files: FileList | null) {
    if (!files?.length) return;
    const picked: ComposerAttachment[] = Array.from(files).map((file) => {
      const kind = file.type.startsWith("image/")
        ? "image"
        : file.name.toLowerCase().endsWith(".pdf")
          ? "pdf"
          : "file";
      const preview = kind === "image" ? URL.createObjectURL(file) : undefined;
      if (preview) objectUrls.add(preview);
      return {
        id: `attachment-${Date.now()}-${attachSeq++}`,
        name: file.name,
        size: formatSize(file.size),
        kind,
        preview,
        file,
      };
    });
    commitAttachments([...attachments(), ...picked]);
    if (fileInput) fileInput.value = "";
  }

  function removeAttachment(id: string, from?: HTMLElement) {
    const target = attachments().find((item) => item.id === id);
    if (target?.preview && objectUrls.has(target.preview)) {
      URL.revokeObjectURL(target.preview);
      objectUrls.delete(target.preview);
    }
    // Focus must not fall to <body>: the chip that takes this one's place keeps
    // it, and an emptied strip hands it back to the editor. Read the neighbour
    // from the DOM before the list update, since <For> keeps its node.
    const chip = from?.closest(".ccc__attach");
    const nextChip = chip?.nextElementSibling ?? chip?.previousElementSibling;
    const next = nextChip?.querySelector<HTMLElement>(".ccc__attach-remove");
    commitAttachments(attachments().filter((item) => item.id !== id));
    onFlush(() => (next?.isConnected ? next : visibleInput)?.focus({ preventScroll: true }));
  }

  function onDragEnter(event: DragEvent) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepth += 1;
    setDragging(true);
  }

  function onDragOver(event: DragEvent) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
  }

  function onDragLeave() {
    if (!dragging()) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) setDragging(false);
  }

  function onDrop(event: DragEvent) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepth = 0;
    setDragging(false);
    onFilesPicked(event.dataTransfer?.files ?? null);
  }

  function commitGoals(next: ComposerGoal[]) {
    if (props.goals === undefined) setInnerGoals(next);
    props.onGoalsChange?.(next);
  }

  function openGoalForm() {
    setGoalForm(true);
    requestAnimationFrame(() => goalInput?.focus());
  }

  function closeGoalForm() {
    setGoalForm(false);
    setGoalDraft("");
    // The tray's add control mounts with the form's removal, so focus after
    // that flush; the toolbar trigger is the fallback when the tray itself
    // goes away with the last goal.
    onFlush(() => (goalAddBtn?.isConnected ? goalAddBtn : triggerEls.add)?.focus({ preventScroll: true }));
  }

  function addGoal() {
    const text = goalDraft().trim();
    if (!text) return;
    if (!goals().some((goal) => goal.text.toLowerCase() === text.toLowerCase())) {
      commitGoals([...goals(), { id: `goal-${Date.now()}-${goalSeq++}`, text }]);
    }
    setGoalDraft("");
    setGoalForm(false);
    visibleInput?.focus();
  }

  function removeGoal(id: string, from?: HTMLElement) {
    const row = from?.closest(".ccc__goal");
    const nextRow = row?.nextElementSibling ?? row?.previousElementSibling;
    const next = nextRow?.querySelector<HTMLElement>(".ccc__goal-remove");
    commitGoals(goals().filter((goal) => goal.id !== id));
    // The tray unmounts with its last goal, so focus goes to the control that
    // adds one back rather than falling to <body>. With the form open the tray
    // stays, so its field is the nearest place to keep typing.
    onFlush(() => {
      const target = next?.isConnected
        ? next
        : goalInput?.isConnected
          ? goalInput
          : goalAddBtn?.isConnected
            ? goalAddBtn
            : triggerEls.add;
      target?.focus({ preventScroll: true });
    });
  }

  function selectMenu(id: MenuId) {
    const next = openMenu() === id ? null : id;
    setOpenMenu(next);
    if (!next) triggerEls[id]?.focus({ preventScroll: true });
  }

  function onAddSelect(rowId: string) {
    if (rowId === "plan") setPlanMode(!planOn());
    if (rowId === "files") fileInput?.click();
    if (rowId === "goal") openGoalForm();
    if (rowId === "folder" && folders().length > 0 && !folderId()) {
      setOpenMenu("folder");
      props.onAddSelect?.(rowId);
      return;
    }
    setOpenMenu(null);
    triggerEls.add?.focus({ preventScroll: true });
    props.onAddSelect?.(rowId);
  }

  function onApprovalSelect(id: string) {
    if (props.approval === undefined) setInnerApproval(id);
    props.onApprovalChange?.(id);
    setOpenMenu(null);
    triggerEls.approval?.focus({ preventScroll: true });
  }

  function onModelSelect(id: string) {
    if (props.model === undefined) setInnerModel(id);
    props.onModelChange?.(id);
    setOpenMenu(null);
    modelBtn?.focus({ preventScroll: true });
  }

  function onFolderSelect(id: string) {
    if (props.folder === undefined) setInnerFolder(id);
    props.onFolderChange?.(id);
    setOpenMenu(null);
    triggerEls.folder?.focus({ preventScroll: true });
  }

  function onAppToggle(id: string) {
    const has = connectedApps().includes(id);
    const next = has ? connectedApps().filter((app) => app !== id) : [...connectedApps(), id];
    if (props.connectedApps === undefined) setInnerApps(next);
    props.onConnectedAppsChange?.(next);
    props.onAddSelect?.(id);
  }

  return (
    <div
      ref={(el) => (rootEl = el)}
      class={`ccc ${props.class ?? ""}`}
      data-tray={props.tray === false ? "off" : undefined}
    >
      <section
        class={`ccc__body ${props.bodyClass ?? ""}`}
        data-recording={props.recording ? "true" : "false"}
        style={{ "--ccc-lines": lines() }}
        aria-label="Message composer"
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <Show when={planOn()}>
          <div class={`ccc__plan ${props.planClass ?? ""}`}>
            <span class="ccc__plan-icon" aria-hidden="true">
              <Plan />
            </span>
            <span class="ccc__plan-title">Plan mode</span>
            <span class="ccc__plan-desc">Research and propose a plan first</span>
            <button type="button" class="ccc__plan-off" onClick={() => setPlanMode(false)}>
              Turn off
            </button>
          </div>
          <span class="ccc__sr-only" role="status" aria-live="polite">
            Plan mode enabled
          </span>
        </Show>

        <div class="ccc__write" onPointerDown={() => visibleInput?.focus()}>
          <Show when={attachments().length > 0}>
            <div class={`ccc__attachments ${props.attachmentsClass ?? ""}`} role="group" aria-label="Attached files">
              <For each={attachments()}>
                {(file) => (
                  <div class="ccc__attach">
                    <Show
                      when={file.kind === "image" && file.preview}
                      fallback={
                        <span class="ccc__attach-icon" aria-hidden="true">
                          {file.kind === "pdf" ? (
                            <DocPdf />
                          ) : file.kind === "image" ? (
                            <DocImage />
                          ) : (
                            <DocDraw />
                          )}
                        </span>
                      }
                    >
                      <img class="ccc__attach-thumb" src={file.preview} alt="" />
                    </Show>
                    <span class="ccc__attach-meta">
                      <span class="ccc__attach-name" title={file.name} dir="auto">
                        {file.name}
                      </span>
                      <Show when={file.size}>
                        <span class="ccc__attach-size">{file.size}</span>
                      </Show>
                    </span>
                    <button
                      type="button"
                      class="ccc__attach-remove"
                      aria-label={`Remove ${file.name}`}
                      onClick={(event) => removeAttachment(file.id, event.currentTarget)}
                    >
                      <Close />
                    </button>
                  </div>
                )}
              </For>
            </div>
          </Show>

          <div class={`ccc__field ${props.fieldClass ?? ""}`}>
            <textarea
              ref={(el) => (mirrorEl = el)}
              class={`ccc__message ${props.inputClass ?? ""}`}
              value={value()}
              readonly
              tabindex={-1}
              aria-hidden="true"
              inert
              dir="auto"
              style={{
                position: "absolute",
                visibility: "hidden",
                height: "0px",
                "min-height": "0px",
                transition: "none",
                "pointer-events": "none",
                overflow: "hidden",
              }}
            />
            <textarea
              ref={(el) => (visibleInput = el)}
              class={`ccc__message ${props.inputClass ?? ""}`}
              value={value()}
              placeholder={props.placeholder ?? "Start by typing..."}
              aria-label="Message"
              aria-describedby={hintId}
              spellcheck={false}
              dir="auto"
              onInput={(event) => setValue(event.currentTarget.value)}
              onKeyDown={(event) => {
                // Without onSend, Enter has nothing to submit: leave it to the
                // textarea so it inserts a newline like Shift+Enter.
                if (event.key !== "Enter" || event.shiftKey || !props.onSend) return;
                // Confirm with an IME must not submit the draft.
                if (event.isComposing || event.keyCode === 229) return;
                event.preventDefault();
                send();
              }}
            />
            <div ref={(el) => (draftEl = el)} class="ccc__draft" aria-hidden="true" dir="auto">
              <span class="ccc__heard">{heard()}</span>
            </div>
            <span id={hintId} class="ccc__sr-only">
              {props.onSend ? ENTER_HINT : NEWLINE_HINT}
            </span>
          </div>

          <div class={`ccc__tools ${props.toolsClass ?? ""}`}>
            <div class="ccc__group">
              <button
                ref={(el) => (triggerEls.add = el)}
                type="button"
                class="ccc__icon-btn"
                aria-label="Add"
                aria-haspopup="menu"
                aria-expanded={(openMenu() === "add" ? "true" : "false")}
                onClick={() => selectMenu("add")}
              >
                <Plus />
              </button>
              <button
                ref={(el) => (triggerEls.approval = el)}
                type="button"
                class="ccc__approval"
                aria-haspopup="listbox"
                aria-expanded={(openMenu() === "approval" ? "true" : "false")}
                onClick={() => selectMenu("approval")}
              >
                <span class="ccc__approval-face" data-morph={morph() === "approval" || undefined}>
                  <span class="ccc__approval-icon" aria-hidden="true">
                    {(() => {
                      const Icon = currentApproval().icon;
                      return <Icon />;
                    })()}
                  </span>
                  <span class="ccc__approval-text">{currentApproval().name}</span>
                </span>
              </button>
            </div>

            <div class="ccc__swap">
              <div class="ccc__group ccc__group--end" inert={props.recording ? true : undefined}>
                <button
                  ref={(el) => (modelBtn = el)}
                  type="button"
                  class="ccc__model"
                  aria-haspopup="listbox"
                  aria-expanded={(openMenu() === "model" ? "true" : "false")}
                  onClick={() => selectMenu("model")}
                >
                  <span class="ccc__model-face" data-morph={morph() === "model" || undefined}>
                    <Show when={currentModel().logo}>
                      {(logo) => (
                        <span class="ccc__model-logo" aria-hidden="true">
                          {(() => {
                            const Icon = logo();
                            return <Icon />;
                          })()}
                        </span>
                      )}
                    </Show>
                    <span class="ccc__model-name" title={currentModel().name} dir="auto">
                      {currentModel().name}
                    </span>
                  </span>
                  <span class="ccc__chevron" aria-hidden="true">
                    <Chevron />
                  </span>
                </button>
                <Show when={props.onRecordingChange}>
                  <button
                    type="button"
                    class="ccc__icon-btn"
                    aria-label="Voice input"
                    onClick={() => {
                      props.onRecordingChange?.(!props.recording);
                      visibleInput?.focus();
                    }}
                  >
                    <Mic />
                  </button>
                </Show>
                <button
                  type="button"
                  class="ccc__send"
                  aria-label="Send message"
                  disabled={sendDisabled()}
                  onClick={send}
                >
                  <ArrowUp />
                </button>
              </div>

              <div
                class="ccc__group ccc__group--end ccc__group--voice"
                inert={!props.recording ? true : undefined}
              >
                <span class="ccc__trace" aria-hidden="true">
                  <For each={levels()}>
                    {(level) => <span style={{ height: `${Math.max(2, level * 16)}px` }} />}
                  </For>
                </span>
                <Show when={props.onDiscardRecording}>
                  <button
                    type="button"
                    class="ccc__button"
                    aria-label="Discard recording"
                    onClick={() => props.onDiscardRecording?.()}
                  >
                    <Close />
                  </button>
                </Show>
                <Show when={props.onUseRecording}>
                  <button
                    type="button"
                    class="ccc__send"
                    aria-label="Use recording"
                    onClick={() => props.onUseRecording?.()}
                  >
                    <Check />
                  </button>
                </Show>
              </div>
            </div>
          </div>
        </div>

        <Show when={goalForm() || goals().length > 0}>
          <div class={`ccc__goals ${props.goalsClass ?? ""}`} role="group" aria-label="Goals">
            <div class="ccc__goals-head">
              <span class="ccc__goals-label">
                <Goal />
                Goals
                <Show when={goals().length > 0}>
                  <span class="ccc__goals-count">{goals().length}</span>
                </Show>
              </span>
              <Show when={goals().length > 0 && !goalForm()}>
                <button
                  ref={(el) => (goalAddBtn = el)}
                  type="button"
                  class="ccc__goals-add"
                  aria-label="Add a goal"
                  onClick={openGoalForm}
                >
                  <Plus />
                </button>
              </Show>
            </div>

            <Show when={goals().length > 0}>
              <ul class="ccc__goal-list">
                <For each={goals()}>
                  {(goal) => (
                    <li class="ccc__goal">
                      <span class="ccc__goal-icon" aria-hidden="true">
                        <Goal />
                      </span>
                      <span class="ccc__goal-text" dir="auto">
                        {goal.text}
                      </span>
                      <button
                        type="button"
                        class="ccc__goal-remove"
                        aria-label={`Remove goal: ${goal.text}`}
                        onClick={(event) => removeGoal(goal.id, event.currentTarget)}
                      >
                        <Close />
                      </button>
                    </li>
                  )}
                </For>
              </ul>
            </Show>

            <Show when={goalForm()}>
              <form
                class="ccc__goal-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  addGoal();
                }}
              >
                <input
                  ref={(el) => (goalInput = el)}
                  class="ccc__goal-input"
                  value={goalDraft()}
                  placeholder="What should I keep working toward?"
                  aria-label="New goal"
                  dir="auto"
                  onInput={(event) => setGoalDraft(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      closeGoalForm();
                    }
                  }}
                />
                <button
                  type="submit"
                  class="ccc__goal-submit"
                  aria-label="Add goal"
                  disabled={goalDraft().trim().length === 0}
                >
                  <ArrowUp />
                </button>
              </form>
            </Show>
          </div>
        </Show>

        <div class={`ccc__foot ${props.footClass ?? ""}`}>
          <button
            ref={(el) => (triggerEls.folder = el)}
            type="button"
            class="ccc__row ccc__row--folder"
            aria-haspopup="listbox"
            aria-expanded={(openMenu() === "folder" ? "true" : "false")}
            onClick={() => selectMenu("folder")}
          >
            <span class="ccc__folder" aria-hidden="true">
              <FolderBrand />
            </span>
            <span class="ccc__row-label" title={currentFolder()?.name} dir="auto">
              {currentFolder()?.name ?? "Work in a folder"}
            </span>
          </button>
          <span class="ccc__hint" aria-hidden="true">
            {props.onSend ? ENTER_HINT : NEWLINE_HINT}
          </span>
          <Show when={apps().length > 0}>
            <button
              ref={(el) => (triggerEls.apps = el)}
              type="button"
              class="ccc__row ccc__row--apps"
              aria-haspopup="menu"
              aria-expanded={(openMenu() === "apps" ? "true" : "false")}
              onClick={() => selectMenu("apps")}
            >
              Connect apps
              <span class="ccc__logos" aria-hidden="true">
                <For each={apps().slice(0, 3)}>
                  {(app) => (
                    <span class="ccc__logo">
                      {(() => {
                        const Logo = app.logo;
                        return <Logo />;
                      })()}
                    </span>
                  )}
                </For>
              </span>
            </button>
          </Show>
        </div>

        <Show when={dragging()}>
          <div class={`ccc__drop ${props.dropClass ?? ""}`} aria-hidden="true">
            <span class="ccc__drop-icon">
              <Paperclip />
            </span>
            <span class="ccc__drop-label">
              <span class="ccc__drop-title">Drop files to attach</span>
              <span class="ccc__drop-desc">Images, PDFs and documents</span>
            </span>
          </div>
        </Show>
      </section>

      <input
        ref={(el) => (fileInput = el)}
        type="file"
        multiple
        hidden
        onChange={(event) => onFilesPicked(event.currentTarget.files)}
      />

      <Menu
        open={openMenu() === "add"}
        onClose={() => setOpenMenu(null)}
        class={props.menuClass}
        trigger={() => triggerEls.add}
        root={() => rootEl}
        wide
        inline
        role="menu"
        label="Add to the chat"
        sections={addSections()}
        onSelect={onAddSelect}
      />

      <Menu
        open={openMenu() === "approval"}
        onClose={() => setOpenMenu(null)}
        class={props.menuClass}
        trigger={() => triggerEls.approval}
        root={() => rootEl}
        width={468}
        align="start"
        role="listbox"
        label="How should actions be approved?"
        head={
          <>
            <span>How should actions be approved?</span>
            <Show when={props.approvalDocsHref}>
              <a class="ccc__menu-link" href={props.approvalDocsHref}>
                Learn more
              </a>
            </Show>
          </>
        }
        sections={[
          {
            rows: approvals().map((approval) => ({
              id: approval.id,
              label: approval.name,
              description: approval.description,
              icon: (() => {
                const Icon = approval.icon;
                return <Icon />;
              })(),
              checked: approval.id === approvalId(),
            })),
          },
        ]}
        onSelect={onApprovalSelect}
      />

      <Menu
        open={openMenu() === "model"}
        onClose={() => setOpenMenu(null)}
        class={props.menuClass}
        trigger={() => modelBtn}
        root={() => rootEl}
        width={260}
        align="end"
        role="listbox"
        label="Select a model"
        sections={[
          {
            rows: models().map((model) => {
              const Logo = model.logo;
              return {
                id: model.id,
                label: model.name,
                icon: Logo ? <Logo /> : <Sparkle />,
                checked: model.id === modelId(),
              };
            }),
          },
        ]}
        onSelect={onModelSelect}
      />

      <Menu
        open={openMenu() === "folder"}
        onClose={() => setOpenMenu(null)}
        class={props.menuClass}
        trigger={() => triggerEls.folder}
        root={() => rootEl}
        width={260}
        align="start"
        role="listbox"
        label="Work in a folder"
        sections={[
          {
            title: "Work in a folder",
            rows: folders().map((folder) => ({
              id: folder.id,
              label: folder.name,
              icon: <Folder />,
              checked: folder.id === folderId(),
            })),
          },
        ]}
        onSelect={onFolderSelect}
      />

      <Menu
        open={openMenu() === "apps"}
        onClose={() => setOpenMenu(null)}
        class={props.menuClass}
        trigger={() => triggerEls.apps}
        root={() => rootEl}
        width={260}
        align="end"
        role="menu"
        label="Apps"
        sections={[
          {
            title: "Apps",
            rows: apps().map((app) => {
              const Logo = app.logo;
              return {
                id: app.id,
                label: app.name,
                icon: <Logo />,
                checked: connectedApps().includes(app.id),
              };
            }),
          },
        ]}
        onSelect={onAppToggle}
      />
    </div>
  );
}