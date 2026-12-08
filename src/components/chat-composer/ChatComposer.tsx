import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";
import "./chat-composer.css";
import Menu from "./Menu";
import type {
  ComposerApp,
  ComposerApproval,
  ComposerFolder,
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
  onSend?: (value: string) => void;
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

  /** Mic state. The transcript drives the live "heard" draft, as in the original demo. */
  recording?: boolean;
  transcript?: string;
  onRecordingChange?: (recording: boolean) => void;
  onDiscardRecording?: () => void;
  onUseRecording?: () => void;

  tray?: boolean;
  approvalDocsHref?: string;
};

const TRACE_BARS = 16;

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
        description: "Turn on plan mode",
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
  const [planOn, setPlanOn] = createSignal(false);

  const models = () => props.models ?? defaultModels;
  const approvals = () => props.approvals ?? defaultApprovals;
  const folders = () => props.folders ?? defaultFolders;
  const apps = () => props.apps ?? defaultApps;
  const addSections = () => props.addSections ?? defaultAddSections;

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
  const sendDisabled = () => value().trim().length === 0;

  const minLines = () => props.minLines ?? 2;
  const maxLines = () => props.maxLines ?? 4;

  // Autosize: mirror textarea at the same width, clamp to [minLines, maxLines].
  createEffect(() => {
    const input = visibleInput;
    const mirror = mirrorEl;
    if (!input || !mirror) return;
    const text = value();
    const taken = props.recording;
    mirror.value = text;
    mirror.style.width = `${input.offsetWidth}px`;
    const content = Math.max(mirror.scrollHeight, taken ? (draftEl?.scrollHeight ?? 0) : 0);
    const lineHeight = parseFloat(getComputedStyle(input).lineHeight) || 1;
    setLines(Math.min(maxLines(), Math.max(minLines(), Math.round(content / lineHeight))));
  });

  // Recording: reveal transcript word by word (320ms) and feed the trace (120ms).
  createEffect(() => {
    if (!props.recording) {
      setHeard("");
      setLevels(Array.from({ length: TRACE_BARS }, () => 0));
      return;
    }
    const words = (props.transcript ?? "").split(/\s+/).filter(Boolean);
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
    onCleanup(() => {
      clearInterval(wordTimer);
      clearInterval(levelTimer);
    });
  });

  // Model swap: morph the face and animate the button width (460ms).
  let lastModel: string | undefined;
  createEffect(() => {
    const id = currentModel().id;
    if (lastModel === undefined) {
      lastModel = id;
      return;
    }
    if (lastModel === id) return;
    lastModel = id;
    setMorph("model");
    const timer = setTimeout(() => setMorph(null), 520);
    onCleanup(() => clearTimeout(timer));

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
  });
  let lastModelWidth = 0;

  createEffect(() => {
    const id = currentApproval().id;
    if (lastApproval === undefined) {
      lastApproval = id;
      return;
    }
    if (lastApproval === id) return;
    lastApproval = id;
    setMorph("approval");
    const timer = setTimeout(() => setMorph(null), 520);
    onCleanup(() => clearTimeout(timer));
  });
  let lastApproval: string | undefined;

  function send() {
    if (sendDisabled()) return;
    props.onSend?.(value());
    setValue("");
    visibleInput?.focus();
  }

  function selectMenu(id: MenuId) {
    const next = openMenu() === id ? null : id;
    setOpenMenu(next);
    if (!next) triggerEls[id]?.focus({ preventScroll: true });
  }

  function onAddSelect(rowId: string) {
    if (rowId === "plan") setPlanOn((v) => !v);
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
        class="ccc__body"
        data-recording={props.recording ? "true" : "false"}
        style={{ "--ccc-lines": lines() }}
        aria-label="Message composer"
      >
        <div class="ccc__write" onPointerDown={() => visibleInput?.focus()}>
          <div class="ccc__field">
            <textarea
              ref={(el) => (mirrorEl = el)}
              class="ccc__message"
              value={value()}
              readonly
              tabIndex={-1}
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
              class="ccc__message"
              value={value()}
              placeholder={props.placeholder ?? "Start by typing..."}
              aria-label="Message"
              spellcheck={false}
              dir="auto"
              onInput={(event) => setValue(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send();
                }
              }}
            />
            <div ref={(el) => (draftEl = el)} class="ccc__draft" aria-hidden="true" dir="auto">
              <span class="ccc__heard">{heard()}</span>
            </div>
          </div>

          <div class="ccc__tools">
            <div class="ccc__group">
              <button
                ref={(el) => (triggerEls.add = el)}
                type="button"
                class="ccc__icon-btn"
                aria-label="Add"
                aria-haspopup="menu"
                aria-expanded={openMenu() === "add"}
                onClick={() => selectMenu("add")}
              >
                <Plus />
              </button>
              <button
                ref={(el) => (triggerEls.approval = el)}
                type="button"
                class="ccc__approval"
                aria-haspopup="listbox"
                aria-expanded={openMenu() === "approval"}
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
                  aria-expanded={openMenu() === "model"}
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
                <button
                  type="button"
                  class="ccc__button"
                  aria-label="Discard recording"
                  onClick={() => props.onDiscardRecording?.()}
                >
                  <Close />
                </button>
                <button
                  type="button"
                  class="ccc__send"
                  aria-label="Use recording"
                  onClick={() => props.onUseRecording?.()}
                >
                  <Check />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="ccc__foot">
          <button
            ref={(el) => (triggerEls.folder = el)}
            type="button"
            class="ccc__row ccc__row--folder"
            aria-haspopup="listbox"
            aria-expanded={openMenu() === "folder"}
            onClick={() => selectMenu("folder")}
          >
            <span class="ccc__folder" aria-hidden="true">
              <FolderBrand />
            </span>
            <span class="ccc__row-label" title={currentFolder()?.name} dir="auto">
              {currentFolder()?.name ?? "Work in a folder"}
            </span>
          </button>
          <Show when={apps().length > 0}>
            <button
              ref={(el) => (triggerEls.apps = el)}
              type="button"
              class="ccc__row ccc__row--apps"
              aria-haspopup="menu"
              aria-expanded={openMenu() === "apps"}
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
      </section>

      <Menu
        open={openMenu() === "add"}
        onClose={() => setOpenMenu(null)}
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
        trigger={() => triggerEls.approval}
        root={() => rootEl}
        width={468}
        align="start"
        role="listbox"
        label="How should actions be approved?"
        head={
          <>
            <span>How should actions be approved?</span>
            <a class="ccc__menu-link" href={props.approvalDocsHref}>
              Learn more
            </a>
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