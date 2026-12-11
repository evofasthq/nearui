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

Only the topmost open modal owns Escape and Tab: a modal that opened later
handles both, and the one underneath leaves them alone. Overlays opened from
inside a panel are part of that modal: a portaled popover or tooltip owns
Escape first (it closes and the modal stays open), and a focused control that
consumed Escape with `preventDefault()` also keeps the modal open. That
includes overlays outside the overlay registry — menus, comboboxes, and
similar panels opened inside the modal — whose own Escape handler consumes
the key and returns focus to its trigger, leaving the modal open. Escape
still does nothing in an alert dialog except being consumed.

Exemption follows the open overlays, not just the layers mounted when the
modal opened: a portaled child mounted afterwards is exempt as soon as its
layer registers, and a marked element that leaves the document while the
modal is open has its attributes restored at once.

While a modal is open, the document outside its backdrop container is
`inert` and `aria-hidden="true"`; the panel, its backdrop container, and every
overlay portaled from inside the panel are exempt. Closing restores every
attribute exactly, so stacked modals each add and drop their own marks: the
page and a lower modal are never left inert or exposed by the other's close.

The focus loop resolves its focusable elements on every Tab press across the
panel and every overlay portaled from it, so controls added, removed, hidden,
or disabled while the panel is open are honoured; when none remain, focus
stays on the panel.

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
