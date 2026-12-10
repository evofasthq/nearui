# tooltip

- Reference implementation: `src/components/ui/tooltip/Tooltip.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `label*` | string. Tooltip text. |
| `children*` | trigger element |
| `side?` | `top` \| `bottom` \| `left` \| `right` |
| `align?` | `start` \| `center` \| `end` |
| `delay?` | number, ms before showing |

## Behavior

Shown on hover and on focus of the trigger. Port via per-framework headless tooltip.
