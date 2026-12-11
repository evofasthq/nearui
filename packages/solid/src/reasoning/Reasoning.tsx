import { createEffect, createSignal, createUniqueId, onCleanup, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Brain, ChevronDown } from "@lucide/solid";
import { createDisclosure, formatDuration } from "./utils";
import "./reasoning.css";

export type ReasoningStatus = "streaming" | "completed";

const AUTO_CLOSE_DELAY = 1000;
const MS_IN_S = 1000;

export type ReasoningProps = {
  /** Reasoning copy, provided by the consumer. Strings are wrapped in a paragraph. */
  children: JSX.Element;
  /** Streaming lifecycle. Prefer `isStreaming` for new consumers. */
  status?: ReasoningStatus;
  /** Whether reasoning is still being produced. Overridden by `status` when set. */
  isStreaming?: boolean;
  /** Accessible group name. Defaults to "Reasoning". */
  label?: string;
  /** Trigger text while the model is still producing reasoning. */
  streamingLabel?: string;
  /** Trigger text once complete when no duration is known. */
  completedLabel?: string;
  /** Elapsed seconds; measured automatically while streaming when omitted. */
  duration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
  /** Extra classes for the disclosure trigger. */
  triggerClass?: string;
  /** Extra classes for the reasoning panel. */
  panelClass?: string;
  /** Extra classes for the content wrapper inside the panel. */
  contentClass?: string;
};

export function Reasoning(props: ReasoningProps) {
  const panelId = `${createUniqueId()}-panel`;

  const streaming = () =>
    props.status !== undefined ? props.status === "streaming" : props.isStreaming === true;

  const [measuredDuration, setMeasuredDuration] = createSignal<number | undefined>();

  const summary = () => {
    if (streaming()) return props.streamingLabel ?? "Thinking...";
    const elapsed = props.duration ?? measuredDuration();
    if (elapsed === undefined) return props.completedLabel ?? "Thought for a few seconds";
    if (elapsed <= 0) return props.completedLabel ?? "Thinking...";
    return `Thought for ${formatDuration(elapsed)}`;
  };

  const { isOpen, setOpen, toggle } = createDisclosure({
    open: () => props.open,
    defaultOpen: props.defaultOpen ?? streaming(),
    onOpenChange: (open) => props.onOpenChange?.(open),
  });

  let startTime: number | null = streaming() ? Date.now() : null;
  let hasAutoClosed = false;
  let closeTimer: number | undefined;
  let panelEl: HTMLDivElement | undefined;

  // Never unmount the panel out from under the user: a focused link, a text
  // selection, or a pointer resting on it means they are still reading or
  // copying. A focused panel otherwise loses focus to <body>, and either way
  // the content vanishes mid-read. Hold the auto-close while that interaction
  // lasts, then close as usual once it ends.
  const userIsInteracting = () => {
    const panel = panelEl;
    if (!panel || !panel.isConnected) return false;
    if (panel.matches(":hover")) return true;
    const active = document.activeElement;
    if (active !== null && panel.contains(active)) return true;
    const selection = document.getSelection();
    return Boolean(
      selection && !selection.isCollapsed && selection.anchorNode && panel.contains(selection.anchorNode),
    );
  };

  const scheduleAutoClose = () => {
    closeTimer = window.setTimeout(() => {
      if (userIsInteracting()) {
        scheduleAutoClose();
        return;
      }
      closeTimer = undefined;
      hasAutoClosed = true;
      setOpen(false);
    }, AUTO_CLOSE_DELAY);
  };

  // Streaming lifecycle: start the clock on stream, record the duration and
  // auto-close the panel once when the stream finishes before the user sees it.
  createEffect(
    () => streaming(),
    (next, previous) => {
    if (previous === undefined || next === previous) return;
    const wasStreaming = previous;

    if (next) {
      window.clearTimeout(closeTimer);
      closeTimer = undefined;
      hasAutoClosed = false;
      startTime = Date.now();
      if (props.open === undefined && props.defaultOpen !== false) setOpen(true);
      return;
    }

    if (!wasStreaming) return;

    if (startTime !== null) {
      setMeasuredDuration(Math.max(1, Math.ceil((Date.now() - startTime) / MS_IN_S)));
      startTime = null;
    }

    if (props.open !== undefined || props.defaultOpen === false || hasAutoClosed || !isOpen()) return;
    scheduleAutoClose();
    },
  );

  onCleanup(() => window.clearTimeout(closeTimer));

  const handleToggle = () => {
    // A manual toggle takes over from the auto-close scheduled for this run.
    if (closeTimer !== undefined) {
      window.clearTimeout(closeTimer);
      closeTimer = undefined;
      hasAutoClosed = true;
    }
    toggle();
  };

  return (
    <div
      class={`aui-reasoning ${props.class ?? ""}`}
      data-status={streaming() ? "streaming" : "completed"}
      data-open={isOpen() ? "" : undefined}
      role="group"
      aria-label={props.label ?? "Reasoning"}
    >
      <button
        type="button"
        class={`ds-ring aui-reasoning__trigger ${props.triggerClass ?? ""}`}
        aria-label={`${props.label ?? "Reasoning"}: ${summary()}`}
        aria-expanded={(isOpen() ? "true" : "false")}
        aria-controls={isOpen() ? panelId : undefined}
        onClick={handleToggle}
      >
        <Brain class="aui-reasoning__icon" size={16} aria-hidden="true" />
        <span
          class={`aui-reasoning__summary${streaming() ? " aui-reasoning__summary--streaming" : ""}`}
        >
          {summary()}
        </span>
        <ChevronDown class="aui-reasoning__chevron" size={16} aria-hidden="true" />
      </button>

      <Show when={isOpen()}>
        <div
          id={panelId}
          ref={(element) => (panelEl = element)}
          class={`aui-reasoning__panel ${props.panelClass ?? ""}`}
          role="region"
          aria-label={`${props.label ?? "Reasoning"} content`}
          aria-busy={(streaming() ? "true" : "false")}
        >
          <div class={`aui-reasoning__content ${props.contentClass ?? ""}`}>
            {typeof props.children === "string" ? (
              <p class="aui-reasoning__text">{props.children}</p>
            ) : (
              props.children
            )}
          </div>
        </div>
      </Show>
    </div>
  );
}
