import { createSignal, createUniqueId, Match, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  Ban,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Clock3,
  LoaderCircle,
  Wrench,
} from "@lucide/solid";
import { CopyButton } from "../copy-button/CopyButton";
import "./tool-call.css";

export type ToolCallStatus = "pending" | "running" | "success" | "error" | "cancelled";

export type ToolCallProps = {
  /** Tool identifier, e.g. "read_file". */
  name: string;
  /** Human title. Defaults to name. */
  title?: string;
  status: ToolCallStatus;
  /** One-line summary shown under the title. */
  description?: string;
  /** Structured or textual input. Objects are pretty-printed as JSON. */
  input?: unknown;
  /** Structured or textual output. Objects are pretty-printed as JSON. */
  output?: unknown;
  /** Error text, Error instance, or structured error. Shown first in the panel. */
  error?: unknown;
  /** Elapsed time, rendered as ms / s / m s. */
  durationMs?: number;
  /** Initial expansion. Defaults to true when status is "error". */
  defaultOpen?: boolean;
  /** Controlled expansion; pair with onOpenChange. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Replaces the default wrench glyph. */
  icon?: JSX.Element;
  inputLabel?: string;
  outputLabel?: string;
  errorLabel?: string;
  /** Set false to omit copy controls on input/output/error. */
  copyable?: boolean;
  /** Extra content at the end of the expanded panel. */
  children?: JSX.Element;
  class?: string;
  /** Extra classes for the header row, button or static. */
  headerClass?: string;
  /** Extra classes for the expanded detail panel. */
  detailClass?: string;
  /** Extra classes for every payload section (error, input, output). */
  sectionClass?: string;
  /** Extra classes for every payload block. */
  payloadClass?: string;
};

const STATUS_LABELS: Record<ToolCallStatus, string> = {
  pending: "Queued",
  running: "Running",
  success: "Completed",
  error: "Failed",
  cancelled: "Cancelled",
};

const formatDuration = (milliseconds: number): string | undefined => {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) return undefined;
  if (milliseconds < 1000) return `${Math.round(milliseconds)} ms`;
  if (milliseconds < 60_000) return `${(milliseconds / 1000).toFixed(1)} s`;
  const minutes = Math.floor(milliseconds / 60_000);
  const seconds = Math.round((milliseconds % 60_000) / 1000);
  return `${minutes}m ${seconds}s`;
};

const payloadKind = (value: unknown): "text" | "json" =>
  typeof value === "string" || value instanceof Error ? "text" : "json";

const stringifyPayload = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (value === undefined) return "";
  if (value instanceof Error) return value.stack ?? `${value.name}: ${value.message}`;
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
};

const StatusMark = (props: { status: ToolCallStatus }) => (
  <Switch fallback={<Clock3 size={12} stroke-width={2} aria-hidden="true" />}>
    <Match when={props.status === "running"}>
      <LoaderCircle class="ds-tool-call__spin" size={12} stroke-width={2} aria-hidden="true" />
    </Match>
    <Match when={props.status === "success"}>
      <CircleCheck size={12} stroke-width={2} aria-hidden="true" />
    </Match>
    <Match when={props.status === "error"}>
      <CircleAlert size={12} stroke-width={2} aria-hidden="true" />
    </Match>
    <Match when={props.status === "cancelled"}>
      <Ban size={12} stroke-width={2} aria-hidden="true" />
    </Match>
  </Switch>
);

export function ToolCall(props: ToolCallProps) {
  const [internalOpen, setInternalOpen] = createSignal(
    props.defaultOpen ?? props.status === "error",
  );

  const expanded = () => props.open ?? internalOpen();
  const hasDetails = () =>
    props.input !== undefined ||
    props.output !== undefined ||
    props.error !== undefined ||
    props.children !== undefined;

  const toggle = () => {
    const next = !expanded();
    if (props.open === undefined) setInternalOpen(next);
    props.onOpenChange?.(next);
  };

  const title = () => props.title ?? props.name;
  const subtitle = () => {
    if (props.description) return props.description;
    return props.title && props.title !== props.name ? props.name : undefined;
  };
  const duration = () =>
    props.durationMs === undefined ? undefined : formatDuration(props.durationMs);
  const errorText = () => {
    if (props.error === undefined) return "";
    return stringifyPayload(props.error);
  };

  const uid = createUniqueId();
  const headerId = `tool-call-${uid}-header`;
  const panelId = `tool-call-${uid}-panel`;

  const headerContent = () => (
    <>
      <span class="ds-tool-call__icon" aria-hidden="true">
        {props.icon ?? <Wrench size={14} stroke-width={1.8} aria-hidden="true" />}
      </span>

      <span class="ds-tool-call__heading">
        <span class="ds-tool-call__title">{title()}</span>
        <Show when={subtitle()}>
          <span class="ds-tool-call__subtitle" title={subtitle()}>
            {subtitle()}
          </span>
        </Show>
      </span>

      <span class="ds-tool-call__meta">
        <Show when={duration()}>
          <span
            class="ds-tool-call__duration"
            title={props.durationMs !== undefined ? `${props.durationMs} ms` : undefined}
          >
            {duration()}
          </span>
        </Show>
        <span class="ds-tool-call__status" aria-hidden="true">
          <StatusMark status={props.status} />
          <span>{STATUS_LABELS[props.status]}</span>
        </span>
        <Show when={hasDetails()}>
          <ChevronDown
            class="ds-tool-call__chevron"
            size={14}
            stroke-width={2}
            aria-hidden="true"
          />
        </Show>
      </span>
    </>
  );

  return (
    <div class={`ds-tool-call ${props.class ?? ""}`} data-status={props.status}>
      <Show
        when={hasDetails()}
        fallback={
          <div class={`ds-tool-call__header ${props.headerClass ?? ""}`} id={headerId}>
            {headerContent()}
          </div>
        }
      >
        <button
          type="button"
          class={`ds-tool-call__header ${props.headerClass ?? ""}`}
          id={headerId}
          aria-expanded={(expanded() ? "true" : "false")}
          aria-controls={expanded() ? panelId : undefined}
          onClick={toggle}
        >
          {headerContent()}
        </button>
      </Show>

      <span class="sr-only" role="status" aria-live="polite">
        {STATUS_LABELS[props.status]}
      </span>

      <Show when={!expanded() && errorText()}>
        <p class="ds-tool-call__error-peek" title={errorText()}>
          {errorText()}
        </p>
      </Show>

      <Show when={hasDetails() && expanded()}>
        <div
          class={`ds-tool-call__detail ${props.detailClass ?? ""}`}
          id={panelId}
          role="region"
          aria-labelledby={headerId}
        >
          <Show when={props.error !== undefined}>
            <section class={`ds-tool-call__section ${props.sectionClass ?? ""}`} aria-label={props.errorLabel ?? "Error"}>
              <div class="ds-tool-call__section-head">
                <span class="ds-tool-call__section-label">{props.errorLabel ?? "Error"}</span>
                <span class="ds-tool-call__section-kind">
                  {payloadKind(props.error)}
                </span>
                <Show when={props.copyable !== false}>
                  <CopyButton
                    value={errorText()}
                    iconOnly
                    ariaLabel="Copy error"
                    label="Copy error"
                  />
                </Show>
              </div>
              <pre class={`ds-tool-call__payload ds-tool-call__payload--error ${props.payloadClass ?? ""}`} tabindex={0}>
                <code>{errorText()}</code>
              </pre>
            </section>
          </Show>

          <Show when={props.input !== undefined}>
            <section class={`ds-tool-call__section ${props.sectionClass ?? ""}`} aria-label={props.inputLabel ?? "Input"}>
              <div class="ds-tool-call__section-head">
                <span class="ds-tool-call__section-label">{props.inputLabel ?? "Input"}</span>
                <span class="ds-tool-call__section-kind">
                  {payloadKind(props.input)}
                </span>
                <Show when={props.copyable !== false}>
                  <CopyButton
                    value={stringifyPayload(props.input)}
                    iconOnly
                    ariaLabel="Copy input"
                    label="Copy input"
                  />
                </Show>
              </div>
              <pre class={`ds-tool-call__payload ${props.payloadClass ?? ""}`} tabindex={0}>
                <code>{stringifyPayload(props.input)}</code>
              </pre>
            </section>
          </Show>

          <Show when={props.output !== undefined}>
            <section class={`ds-tool-call__section ${props.sectionClass ?? ""}`} aria-label={props.outputLabel ?? "Output"}>
              <div class="ds-tool-call__section-head">
                <span class="ds-tool-call__section-label">{props.outputLabel ?? "Output"}</span>
                <span class="ds-tool-call__section-kind">
                  {payloadKind(props.output)}
                </span>
                <Show when={props.copyable !== false}>
                  <CopyButton
                    value={stringifyPayload(props.output)}
                    iconOnly
                    ariaLabel="Copy output"
                    label="Copy output"
                  />
                </Show>
              </div>
              <pre class={`ds-tool-call__payload ${props.payloadClass ?? ""}`} tabindex={0}>
                <code>{stringifyPayload(props.output)}</code>
              </pre>
            </section>
          </Show>

          <Show when={props.children !== undefined}>
            <div class="ds-tool-call__extra">{props.children}</div>
          </Show>
        </div>
      </Show>
    </div>
  );
}
