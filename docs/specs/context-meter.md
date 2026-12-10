# context-meter

- Reference implementation: `src/components/context-meter/ContextMeter.tsx`
- Shared logic: @nearui/core context accounting: `contextRows`, `contextCells`, `formatTokens`, `formatPercent`, types `ContextUsage`/`ContextCategory`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `usage*` | `ContextUsage` snapshot from the agent |
| `thresholdPercent?` | number, warning threshold |
| `tones?` | `ContextTones` CSS colors per segment |
| `onOpen?` | () => void, opens detail popover |
| `ariaLabel?` | string |

## Behavior

Rows: system, tools, conversation, overhead (used minus accounted, only when > 0), then categories. Matrix: 20x5 cells filled in legend order; any row with tokens gets at least one cell; unclaimed remainder uses the unclaimed tone; limit <= 0 renders all-free. Never throws on partial usage.
