# snippet

- Reference implementation: `src/components/snippet/Snippet.tsx`
- Shared logic: @nearui/core `copyText`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `code*` | string copied by the snippet copy button |
| `children?` | composed parts (text, input, addons) |

## Behavior

Compound parts share one snippet context; copy state is per snippet, not global.
