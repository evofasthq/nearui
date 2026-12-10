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

The trigger's first focusable descendant (or the trigger wrapper itself when it
holds no control, which then gets `tabindex="-1"`) is linked with
`aria-describedby`. An existing `aria-describedby` is kept: the tooltip id is
appended and the original value restored when the tooltip unmounts.

The panel accepts pointer input, so moving the pointer from the trigger onto
the panel keeps it open; it closes only after the pointer leaves both.

Escape dismisses an open tooltip while focus is on or inside its trigger; the
tooltip closes immediately (timers cancelled) and focus stays on the trigger,
or returns to the trigger's control when focus had moved into the panel. A
tooltip without focus inside it does not take Escape from another overlay: an
enclosing dialog stays open, and a dialog under a focused tooltip also stays
open when Escape dismisses only the tooltip.

The panel carries the theme markers of the subtree the trigger lives in
(`.dark` / `.light` / `data-theme`) when that subtree is not the document root,
so a portaled tooltip keeps its trigger's theme.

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
