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

## Customization

`Terminal` passes any extra HTML attributes and `class` to its root. Each part already takes `class`, so compose parts instead of adding per-part props: `TerminalHeader`, `TerminalTitle`, `TerminalStatus`, `TerminalActions`, `TerminalContent`, `TerminalCopyButton` and `TerminalClearButton` all augment their default classes. Passing `children` to `TerminalContent` replaces the default output block.
