# tabs

- Reference implementation: `src/components/ui/tabs/Tabs.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `items*` | `{ id, label, content }[]` |
| `label*` | string. Accessible name for the tablist. |

## Behavior

Arrow keys move focus and selection (roving tabindex). First tab active by default.
