# terminal

- Reference implementation: `src/components/terminal/Terminal.tsx`
- Shared logic: @nearui/core `parseAnsi`, `ansi256Color`, `AnsiSegment`, `AnsiTheme`, `ParseAnsiOptions`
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

ANSI parsing is @nearui/core `parseAnsi(input, { theme })`: SGR reset/bold/italic/underline/dim, standard/bright/256/truecolor fg+bg; unknown and malformed sequences are dropped, links stripped.

- **Theme is explicit.** The parser never reads the document. Its 16 standard and bright colours come from `theme: "light" | "dark"` (default `"light"`), and `ansi256Color(index, theme)` takes the same argument. 256-colour cube and greyscale indices are theme-independent.
- **Standard order.** Index 30-37 / 40-47 / 90-97 / 100-107 map to the ANSI order black, red, green, yellow, blue, magenta, cyan, white. Hues use the repo palette and reach AA on both grounds.
- **Reset clears everything.** SGR `0` returns the style to default; codes after it in the same sequence still apply. `22` clears bold and dim together, `23` italic, `24` underline, `39` fg, `49` bg.
- **Effective theme of the subtree.** `TerminalContent` resolves the theme of its own scope: the nearest ancestor `.dark` / `.light` / `[data-theme="dark"|"light"]` wins, so a terminal pinned light inside a dark page (or the reverse) uses that palette. With no marker it falls back to the pane's computed `color-scheme`, then `prefers-color-scheme`. The pane watches class, `data-theme`, and media changes and re-parses, so a host that flips the theme or updates a subtree picker recolours the output without a new `output` value.
- **Compound parts.** Header, Title, Status, Actions, Content, CopyButton and ClearButton share one context per terminal.

## Customization

`Terminal` passes any extra HTML attributes and `class` to its root. Each part already takes `class`, so compose parts instead of adding per-part props: `TerminalHeader`, `TerminalTitle`, `TerminalStatus`, `TerminalActions`, `TerminalContent`, `TerminalCopyButton` and `TerminalClearButton` all augment their default classes. Passing `children` to `TerminalContent` replaces the default output block.

## Motion

The streaming cursor blinks for four cycles (4.4s) and then stays solid while streaming continues, so no animation runs indefinitely. Under `prefers-reduced-motion: reduce` the blink and button transitions are off, and the cursor renders solid.