# dialog

- Reference implementation: `src/components/ui/dialog/Dialog.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `open*` | boolean. Controlled visibility. |
| `onClose*` | () => void. Called on Escape, backdrop click, and close button. |
| `title*` | string. Dialog heading. |
| `description?` | string |
| `children?` | body content |
| `footer?` | footer content |
| `closeLabel?` | string, aria-label for the close button |
| `initialFocusSelector?` | CSS selector scoped to the panel for initial focus |
| `class?` | additional classes for the panel |
| `overlayClass?` | additional classes for the backdrop layer |
| `headerClass?` | header row |
| `titleClass?` | heading |
| `descriptionClass?` | description |
| `contentClass?` | body |
| `footerClass?` | footer |
| `closeButtonClass?` | close button |

## Behavior

Native `<dialog>` top layer semantics preferred: page behind is inert, `::backdrop` dims. Focus returns to the trigger on close. Port via per-framework headless dialog (Kobalte/Radix/Reka/Bits).

The focus loop resolves its focusable elements on every Tab press, so controls
added, removed, hidden, or disabled while the panel is open are honoured; when
none remain, focus stays on the panel.

## Customization

Class props augment the default classes; they never replace them, so appearance,
layout, and animation stay as shipped unless a declaration overrides it. CSS
cascade decides precedence for conflicting declarations. Class props are read
reactively and may change at runtime.

- The body is always rendered; the footer only when `footer` is provided.
- `title` and the panel's `aria-labelledby` stay bound; a class prop cannot
  detach the accessible name or description.
- `overlayClass` styles the backdrop button without changing its
  `tabindex={-1}` or its close behavior.
