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
| `class?` | additional classes for the root wrapper |
| `style?` | inline styles for the root wrapper |
| `triggerClass?` | additional classes for the trigger wrapper |
| `panelClass?` | additional classes for the floating panel |

## Behavior

Shown on hover and on focus of the trigger. Port via per-framework headless tooltip.

## Customization

Class props augment the default classes (`ds-tooltip`, `inline-flex`,
`ds-tooltip-panel`); they never replace them, so placement, motion, and
`:focus-visible` behavior stay as shipped. CSS cascade decides precedence for
conflicting declarations. Class props are read reactively and may change at
runtime.

- `class`/`style` target the root wrapper that owns the hover and focus
  handlers; `triggerClass` targets only the inline trigger wrapper, so a
  layout change there does not move the pointer listeners.
- `panelClass` cannot remove `role="tooltip"`, the panel `id`, or the
  `aria-describedby` wiring on the trigger.
