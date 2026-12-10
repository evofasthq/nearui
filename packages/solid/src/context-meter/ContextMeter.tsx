import { createMemo, For, Show } from "solid-js";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "../ui/hover-card/HoverCard";
import { formatPercent, formatTokens } from "./format";
import {
  contextCells,
  contextRows,
  MATRIX_COLUMNS,
  type ContextTones,
} from "./context-usage";
import type { ContextUsage } from "./types";
import "./context-meter.css";

export type ContextMeterProps = {
  usage: ContextUsage;
  /** Re-read the exact snapshot; called when the panel opens. */
  onOpen?: () => void;
  /** Where the meter turns amber; falls back to the agent threshold. */
  thresholdPercent?: number;
  /** Override the legend/matrix colours. Defaults to repo status tokens. */
  tones?: ContextTones;
  /** Accessible name for the trigger ring. */
  ariaLabel?: string;
  class?: string;
  /** Extra classes for the percentage trigger button. */
  triggerClass?: string;
  /** Extra classes for the detail panel. */
  panelClass?: string;
};

// A 12-unit circle: 2πr with r = 5.5, so the dash array is exact.
const RADIUS = 5.5;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Context usage, opened from the composer's ring.
 *
 * A store that has attached but not yet read the session info carries
 * zeroes. Rendering "0%" of a 0-token window would claim the conversation
 * is empty; a dash says the truth, which is that nothing is known yet.
 *
 * Two figures move at different rates in the source app: `used` streams in
 * on every frame, so the ring and percentage are live, while the itemized
 * breakdown is snapshot-only. `onOpen` exists so hosts re-read the snapshot
 * when the panel opens instead of showing whatever attach captured.
 */
export function ContextMeter(props: ContextMeterProps) {
  const known = createMemo(() => props.usage.limit > 0);
  const percent = createMemo(() =>
    props.usage.limit === 0 ? 0 : (props.usage.used / props.usage.limit) * 100,
  );

  /**
   * The warning point: the reader's setting and the agent's auto-compact
   * threshold are different numbers, so warn at whichever comes first.
   */
  const warnAt = createMemo(() =>
    props.thresholdPercent === undefined
      ? props.usage.autoCompactThresholdPercent
      : Math.min(props.thresholdPercent, props.usage.autoCompactThresholdPercent),
  );

  const tone = createMemo(() =>
    !known()
      ? "ds-context-meter__pct--unknown"
      : percent() > 90
        ? "ds-context-meter__pct--danger"
        : percent() > warnAt()
          ? "ds-context-meter__pct--warn"
          : "ds-context-meter__pct--ok",
  );

  const stroke = createMemo(() =>
    percent() > 90
      ? "var(--aui-danger)"
      : percent() > warnAt()
        ? "var(--aui-warning)"
        : "var(--aui-success)",
  );

  const remaining = createMemo(() => Math.max(0, props.usage.limit - props.usage.used));
  const filled = createMemo(() => Math.min(1, percent() / 100) * CIRCUMFERENCE);
  const rows = createMemo(() => contextRows(props.usage, props.tones));
  const cells = createMemo(() => contextCells(props.usage, rows(), props.tones));
  const threshold = createMemo(() => props.usage.autoCompactThresholdPercent);

  const badgeTone = createMemo(() =>
    percent() > 90
      ? "ds-context-meter__badge--danger"
      : percent() > warnAt()
        ? "ds-context-meter__badge--warn"
        : "ds-context-meter__badge--neutral",
  );

  return (
    <HoverCard class={`ds-context-meter ${props.class ?? ""}`}>
      <HoverCardTrigger>
        <button
          type="button"
          class={`ds-context-meter__trigger ds-ring ${props.triggerClass ?? ""}`}
          aria-label={
            props.ariaLabel ??
            (known() ? `Context ${formatPercent(percent() / 100)} used` : "Context usage unknown")
          }
          onPointerEnter={() => props.onOpen?.()}
          onFocus={() => props.onOpen?.()}
        >
          <span class={`ds-context-meter__pct tabular ${tone()}`}>
            {known() ? formatPercent(percent() / 100) : "--"}
          </span>
          <svg viewBox="0 0 14 14" class="ds-context-meter__ring" aria-hidden="true">
            <circle cx="7" cy="7" r={RADIUS} fill="none" stroke-width="1.6" class="ds-context-meter__ring-track" />
            <circle
              cx="7"
              cy="7"
              r={RADIUS}
              fill="none"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke={stroke()}
              stroke-dasharray={`${filled()} ${CIRCUMFERENCE}`}
            />
          </svg>
        </button>
      </HoverCardTrigger>

      <HoverCardContent label="Context window" side="top" class={`ds-context-meter__panel ${props.panelClass ?? ""}`}>
        <div class="ds-context-meter__head">
          <p class="ds-context-meter__title">Context window</p>
          <span class="ds-context-meter__threshold">auto-compact {threshold()}%</span>
        </div>

        <div class="ds-context-meter__body">
          <Show
            when={known()}
            fallback={
              <p class="ds-context-meter__unknown">
                The agent has not reported this session's context window yet.
              </p>
            }
          >
            <div class="ds-context-meter__headline">
              <span class="ds-context-meter__used tabular">{formatTokens(props.usage.used)}</span>
              <span class="ds-context-meter__of">of {formatTokens(props.usage.limit)} tokens</span>
              <span class={`ds-context-meter__badge tabular ${badgeTone()}`}>
                {formatPercent(percent() / 100)}
              </span>
            </div>

            <div
              class="ds-context-meter__matrix"
              style={{ "grid-template-columns": `repeat(${MATRIX_COLUMNS}, minmax(0, 1fr))` }}
              aria-hidden="true"
            >
              <For each={cells()}>
                {(cell) => (
                  <span
                    class="ds-context-meter__cell"
                    style={{ background: cell ?? "color-mix(in srgb, var(--aui-border) 50%, transparent)" }}
                  />
                )}
              </For>
            </div>

            <ul class="ds-context-meter__legend">
              <For each={rows()}>
                {(row) => (
                  <li class="ds-context-meter__row">
                    <span class="ds-context-meter__swatch" style={{ background: row.tone }} aria-hidden="true" />
                    <span class="ds-context-meter__label">{row.label}</span>
                    <Show when={row.detail}>
                      <span class="ds-context-meter__detail">{row.detail}</span>
                    </Show>
                    <span class="ds-context-meter__tokens tabular">{formatTokens(row.tokens)}</span>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </div>

        <div class="ds-context-meter__foot">
          <span class="ds-context-meter__free tabular">
            {known() ? `${formatTokens(remaining())} free` : "--"}
          </span>
          <span class="ds-context-meter__counts">
            {props.usage.turnCount} turns · {props.usage.toolCallCount} tools
            <Show when={props.usage.compactionCount > 0}> · {props.usage.compactionCount} compactions</Show>
          </span>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
