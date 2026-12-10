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
| `hoverEffect?` | `lift` \| `sheen` \| `underline` \| `none`. Hover motion layered over variant colour/shadow feedback. Default per variant: `primary` → `sheen`, `secondary`/`danger` → `lift`, `ghost` → `underline`. `none` keeps only variant feedback. |

## Behavior

Extends native button attributes. Disabled buttons are not focusable and show reduced opacity.

Hover motion lives in `button.css` (`.ds-button-lift` / `.ds-button-sheen` / `.ds-button-underline`): token durations/easing only, gated to `(hover: hover)`, suppressed under `prefers-reduced-motion`, and never applied while disabled. The sheen is a single pass per hover, never a loop. Press feedback (`.ds-press` scale) composes with lift via the individual `translate` property.
