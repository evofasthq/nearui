# button

- Reference implementation: `src/components/ui/button/Button.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `variant?` | `primary` \| `secondary` \| `ghost` \| `danger` (default `primary`) |
| `size?` | `sm` \| `md` \| `lg` (default `md`) |
| `loading?` | boolean. Disables the button and sets `aria-busy`; shows spinner. |
| `spinnerClass?` | string. Extra classes on the loading spinner. Default classes stay. |

## Behavior

Extends native button attributes. Disabled buttons are not focusable and show reduced opacity.
