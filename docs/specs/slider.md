# slider

- Reference implementation: `packages/solid/src/ui/slider/Slider.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `label` | string. Visible label and accessible name for the range input. |
| `min?` | number (default `0`). Lower range bound. |
| `max?` | number (default `100`). Upper range bound. |
| `step?` | number (default `1`). Keyboard and pointer granularity. |
| `value` | number. Current value; the display clamps it to the range. |
| `onChange` | `(value: number) => void`. Called on each input movement. |
| `format?` | `(value: number) => string` (default `String`). Formats the output readout and `aria-valuetext`. |
| `hint?` | string. Optional message under the slider, linked with `aria-describedby`. |
| `disabled?` | boolean. Disables the input, cursor, and opacity feedback. |
| `variant?` | `default` \| `success` \| `warning` \| `danger` \| `info` (default `default`). Fill colour of the track from the matching `--aui-*` token. `default` keeps the current primary fill. |
| `thumb?` | `default` \| `filled` \| `ring` (default `default`). Thumb treatment: `filled` paints the thumb with the variant fill; `ring` keeps the surface thumb and draws a thick accent outline on hover and `:focus-visible`. |
| `labelClass?` / `valueClass?` / `inputClass?` / `hintClass?` | string. Extra classes for each part; defaults stay. |

## Behavior

Extends the native range input semantics. The filled portion is painted through the `--ds-slider-fill` custom property (plus `--ds-slider-accent` for the variant). While dragging, the formatted value is announced through a polite live region. `onChange` fires once per movement through `onInput`.

Style types never change geometry on their own: track height, thumb size, and coarse-pointer sizing stay as in `slider.css`. Thumb scale on hover/active and the reduced-motion rules are unchanged; `ring` outline appears instantly under reduced motion. Disabled sliders show no variant or thumb emphasis beyond reduced opacity.
