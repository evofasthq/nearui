/**
 * Token formatting for the context meter, ported from alnair-cli
 * (`#lib/harness/format.ts`). Kept dependency-free so the meter stays a
 * presentational clone.
 */

export function formatTokens(tokens: number): string {
  if (tokens < 1_000) return `${tokens}`;
  if (tokens < 1_000_000) return `${(tokens / 1_000).toFixed(tokens < 10_000 ? 1 : 0)}k`;
  return `${(tokens / 1_000_000).toFixed(1)}M`;
}

export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}
