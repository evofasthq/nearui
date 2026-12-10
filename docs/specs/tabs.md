# tabs

- Reference implementation: `src/components/ui/tabs/Tabs.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `items*` | `{ id, label, content }[]` |
| `label*` | string. Accessible name for the tablist. |
| `class?` | additional classes for the root wrapper |
| `listClass?` | additional classes for the tablist |
| `tabClass?` | additional classes for every tab button |
| `panelClass?` | additional classes for the tab panel |

## Behavior

Arrow keys move focus and selection (roving tabindex). First tab active by default.

`items` may change at runtime, including starting empty. The active tab stays in
the list: if the selected item disappears, the first remaining item becomes
active; an empty list has no active tab and no zero-tabindex tab.

## Customization

Class props augment the default classes; they never replace them, so the
underline indicator, `:focus-visible` ring, and panel transition stay as
shipped. CSS cascade decides precedence for conflicting declarations. Class
props are read reactively and may change at runtime.

- `tabClass` applies to both selected and unselected tabs, so use it for
  sizing or spacing; selection styling itself is driven by `aria-selected`.
- `panelClass` styles the panel that carries `role="tabpanel"` and the
  `aria-labelledby` link to its tab; the class cannot detach those attributes.
- The panel renders only for the active item; `panelClass` never forces it to
  render.
