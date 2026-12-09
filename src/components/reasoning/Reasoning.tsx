import { createEffect, createUniqueId, Show, type JSX } from "solid-js";
import { Brain, ChevronDown, LoaderCircle } from "lucide-solid";
import { createDisclosure, formatDuration } from "./utils";
import "./reasoning.css";

export type ReasoningStatus = "streaming" | "completed";

export type ReasoningProps = {
  /** Reasoning copy, provided by the consumer. Strings are wrapped in a paragraph. */
  children: JSX.Element;
  status?: ReasoningStatus;
  /** Accessible group name. Defaults to "Reasoning". */
  label?: string;
  /** Trigger text while the model is still producing reasoning. */
  streamingLabel?: string;
  /** Trigger text once complete when no duration is supplied. */
  completedLabel?: string;
  /** Elapsed seconds; renders as "Thought for 4s" when complete. */
  duration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
};

export function Reasoning(props: ReasoningProps) {
  const panelId = `${createUniqueId()}-panel`;
  const status = () => props.status ?? "completed";

  const summary = () => {
    if (status() === "streaming") return props.streamingLabel ?? "Thinking…";
    if (props.duration !== undefined) return `Thought for ${formatDuration(props.duration)}`;
    return props.completedLabel ?? "Thought process";
  };

  const { isOpen, setOpen, toggle } = createDisclosure({
    open: () => props.open,
    defaultOpen: props.defaultOpen ?? status() === "streaming",
    onOpenChange: (open) => props.onOpenChange?.(open),
  });

  let lastStatus = status();
  createEffect(() => {
    const next = status();
    if (next === lastStatus) return;
    const previous = lastStatus;
    lastStatus = next;
    // Controlled consumers decide open state themselves.
    if (props.open !== undefined) return;
    setOpen(next === "streaming" && previous !== "streaming");
  });

  return (
    <div
      class={`aui-reasoning ${props.class ?? ""}`}
      data-status={status()}
      data-open={isOpen() ? "" : undefined}
      role="group"
      aria-label={props.label ?? "Reasoning"}
    >
      <button
        type="button"
        class="ds-ring aui-reasoning__trigger"
        aria-label={`${props.label ?? "Reasoning"}: ${summary()}`}
        aria-expanded={isOpen()}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span class="aui-reasoning__icon" aria-hidden="true">
          <Show when={status() === "streaming"} fallback={<Brain size={14} />}>
            <LoaderCircle class="aui-reasoning__spinner" size={14} />
          </Show>
        </span>
        <span class="aui-reasoning__summary">{summary()}</span>
        <ChevronDown class="aui-reasoning__chevron" size={14} aria-hidden="true" />
      </button>

      <Show when={isOpen()}>
        <div
          id={panelId}
          class="aui-reasoning__panel"
          role="region"
          aria-label={`${props.label ?? "Reasoning"} content`}
          aria-busy={status() === "streaming"}
        >
          <div class="aui-reasoning__content">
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
