# icon-button

- Reference implementation: `packages/solid/src/ui/icon-button/IconButton.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)
- Hover motion shares `../button/button.css` with Button; the label reveal has its own `icon-button.css`.
- Hover motion shares `../button/button.css` with Button; no separate stylesheet.

## Props

| Prop | Type / contract |
| --- | --- |
| `label` | string. Required accessible name, rendered as `aria-label`. |
| `variant?` | `ghost` \| `outline` \| `solid` (default `ghost`) |
| `size?` | `sm` \| `md` (default `md`) |
| `pressed?` | boolean. When set, emits `aria-pressed` (`true`/`false`), pressed styling, and toggle semantics. When unset, `aria-pressed` is emitted only if the consumer passes it natively. |
| `hoverEffect?` | `lift` \| `sheen` \| `underline` \| `none` (`ButtonHoverEffect`). Hover motion layered over variant colour/shadow feedback. Default per variant: `solid` → `sheen`, `outline` → `lift`, `ghost` → `none`. `none` keeps only variant feedback. |
| `showLabelOnHover?` | boolean (default `false`). Reveals `label` as visible text beside the icon on hover and `:focus-visible`. The span is `aria-hidden`; the accessible name remains `aria-label`. Opt-in: consumers using `Tooltip` never render both. |

## Behavior

Extends native button attributes. Disabled buttons are not focusable and show reduced opacity.

Hover motion lives in `button.css` (`.ds-button-lift` / `.ds-button-sheen` / `.ds-button-underline`): token durations/easing only, gated to `(hover: hover)`, suppressed under `prefers-reduced-motion`, and never applied while disabled. The sheen is a single pass per hover, never a loop. Press feedback (`.ds-press` scale) composes with lift via the individual `translate` property.

Ghost defaults to `none`: a square icon button has no label for an underline to sit under, and ghost carries no surface to lift or sweep. `underline` remains available as an explicit opt-in.

Label reveal lives in `icon-button.css` (`.ds-icon-button__label`, `0fr` -> `1fr` grid expansion): token durations/easing only, gated to `(hover: hover)`, suppressed under `prefers-reduced-motion`, and never applied while disabled. On coarse pointers the label never expands; the accessible name is unchanged.
