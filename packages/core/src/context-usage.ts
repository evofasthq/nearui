/**
 * Context-window accounting, ported from alnair-cli
 * (`#lib/harness/context-usage.ts`) and remapped onto this repo's tokens.
 * Tones are CSS colours (see context-meter.css), not framework classes.
 */

import type { ContextUsage } from "./context-types.js";

export type ContextRow = {
  label: string;
  tokens: number;
  detail?: string;
  /** CSS colour for the legend swatch and matrix cells. */
  tone: string;
};

/** One cell of the matrix: a tone colour, or `null` for free space. */
export type ContextCell = string | null;

export const MATRIX_COLUMNS = 20;
export const MATRIX_ROWS = 5;
export const MATRIX_CELLS = MATRIX_COLUMNS * MATRIX_ROWS;

export type ContextTones = {
  system: string;
  tools: string;
  conversation: string;
  overhead: string;
  category: string;
  unclaimed: string;
};

export const DEFAULT_TONES: ContextTones = {
  system: "var(--aui-placeholder)",
  tools: "var(--aui-info)",
  conversation: "var(--aui-purple)",
  overhead: "var(--aui-warning)",
  category: "var(--aui-success)",
  unclaimed: "color-mix(in srgb, var(--aui-placeholder) 55%, transparent)",
};

export function contextRows(usage: ContextUsage, tones: ContextTones = DEFAULT_TONES): ContextRow[] {
  const accounted = usage.systemPromptTokens + usage.toolDefinitionsTokens + usage.messageTokens;
  const overhead = Math.max(0, usage.used - accounted);

  return [
    { label: "System prompt", tokens: usage.systemPromptTokens, tone: tones.system },
    {
      label: "Tool definitions",
      tokens: usage.toolDefinitionsTokens,
      detail: usage.toolDefinitionsCount > 0 ? `${usage.toolDefinitionsCount} tools` : undefined,
      tone: tones.tools,
    },
    {
      label: "Conversation",
      tokens: usage.messageTokens,
      detail: usage.messageCount > 0 ? `${usage.messageCount} items` : undefined,
      tone: tones.conversation,
    },
    ...(overhead > 0
      ? [{ label: "Overhead", tokens: overhead, detail: "not itemized", tone: tones.overhead }]
      : []),
    ...usage.categories.map((category) => ({
      label: category.label,
      tokens: category.tokens,
      detail: category.detail,
      tone: tones.category,
    })),
  ];
}

/**
 * Assign every cell a row, filling in legend order, then pad with free space.
 * A category with any tokens gets at least one cell, so a small row never
 * vanishes from the matrix while still appearing in the legend.
 */
export function contextCells(
  usage: ContextUsage,
  rows: ContextRow[],
  tones: ContextTones = DEFAULT_TONES,
): ContextCell[] {
  const out: ContextCell[] = [];
  if (usage.limit <= 0) return Array<ContextCell>(MATRIX_CELLS).fill(null);

  const perCell = usage.limit / MATRIX_CELLS;
  let remaining = Math.round((usage.used / usage.limit) * MATRIX_CELLS);
  if (remaining === 0 && usage.used > 0) remaining = 1;

  for (const row of rows) {
    if (remaining <= 0) break;
    let count = Math.round(row.tokens / perCell);
    if (count === 0 && row.tokens > 0) count = 1;
    count = Math.min(count, remaining);
    for (let index = 0; index < count; index += 1) out.push(row.tone);
    remaining -= count;
  }

  while (remaining > 0) {
    out.push(tones.unclaimed);
    remaining -= 1;
  }

  while (out.length < MATRIX_CELLS) out.push(null);
  return out;
}
