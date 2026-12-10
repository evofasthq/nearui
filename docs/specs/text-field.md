# text-field

- Reference implementation: `src/components/ui/text-field/TextField.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `label*` | string. Visible label, associated via generated or provided `id`. |
| `hint?` | string. Supporting text linked with `aria-describedby`. |
| `error?` | string. When present: `aria-invalid`, danger border, error text replaces hint. |

## Behavior

Extends native input attributes. Required marker is visual plus native `required`.
