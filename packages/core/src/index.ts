/**
 * @nearui/core — framework-agnostic logic for nearui components.
 *
 * This package must never import solid-js, react, vue, or svelte, and must
 * not touch the DOM except in clipboard.ts (which returns a boolean).
 * Shared types live here so every framework package implements the same
 * contracts. See docs/rfc/RFC-0001-monorepo-fase-0.md section 4.2.
 */

export {
  parseAnsi,
  ansi256Color,
  type AnsiSegment,
  type AnsiTheme,
  type ParseAnsiOptions,
} from "./ansi.js";
export { formatTokens, formatPercent } from "./format.js";
export {
  contextRows,
  contextCells,
  MATRIX_COLUMNS,
  MATRIX_ROWS,
  MATRIX_CELLS,
  DEFAULT_TONES,
  type ContextRow,
  type ContextCell,
  type ContextTones,
} from "./context-usage.js";
export type { ContextUsage, ContextCategory } from "./context-types.js";
export { copyText } from "./clipboard.js";
export {
  emptyDraft,
  toggleChoice,
  setNotes,
  isAnswered,
  isComplete,
  answeredOnly,
  type QuestionDraft,
} from "./questions.js";
export type {
  QuestionChoice,
  QuestionPrompt,
  QuestionAnswer,
  QuestionRequest,
} from "./question-types.js";
