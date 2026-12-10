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

## Behavior

Native `<dialog>` top layer semantics preferred: page behind is inert, `::backdrop` dims. Focus returns to the trigger on close. Port via per-framework headless dialog (Kobalte/Radix/Reka/Bits).
