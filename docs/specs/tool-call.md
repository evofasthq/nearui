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
