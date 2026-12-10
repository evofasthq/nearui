# terminal

- Reference implementation: `src/components/terminal/Terminal.tsx`
- Shared logic: @nearui/core `parseAnsi`, `AnsiSegment`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `output*` | string, raw terminal output including ANSI codes |
| `isStreaming?` | boolean |
| `autoScroll?` | boolean |
| `onClear?` | () => void, enables the clear action |
| `children?` | extra header actions |

## Behavior

ANSI parsing is @nearui/core `parseAnsi`: SGR reset/bold/italic/underline/dim, standard/bright/256/truecolor fg+bg; unknown and malformed sequences are dropped, links stripped. Compound parts (Header, Title, Status, Actions, Content, CopyButton, ClearButton) share one context per terminal.
