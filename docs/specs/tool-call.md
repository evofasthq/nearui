# tool-call

- Reference implementation: `src/components/tool-call/ToolCall.tsx`
- Shared logic: @nearui/core `copyText`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `name*` | string, tool identifier |
| `status*` | `pending` \| `running` \| `success` \| `error` \| `cancelled` |
| `title? / description?` | human-readable labels |
| `input? / output? / error?` | unknown payloads, stringified for display |
| `durationMs?` | number |
| `open? / defaultOpen? / onOpenChange?` | controlled or uncontrolled disclosure |
| `copyable?` | copy payload button |

## Behavior

Disclosure toggles with Enter/Space when the header is focused; state persists across status changes.

The running icon spins for a finite loop (about 4.5 seconds), then holds its static glyph. The `Running` status text and `role="status"` live region carry the state, so a stopped icon never reads as completed.

## Customization

Every class prop adds to the default classes; CSS cascade decides conflicting declarations. They react to changes and never create a part that would not otherwise render.

| Prop | Element |
| --- | --- |
| `class` | tool-call root |
| `headerClass` | header row, whether static or the disclosure button |
| `detailClass` | expanded detail panel |
| `sectionClass` | every payload section (error, input, output) |
| `payloadClass` | every payload block |
