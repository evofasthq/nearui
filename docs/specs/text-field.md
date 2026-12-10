# text-field

- Reference implementation: `src/components/ui/text-field/TextField.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `label*` | string. Visible label, associated via generated or provided `id`. |
| `hint?` | string. Supporting text linked with `aria-describedby`. |
| `error?` | string. When present: `aria-invalid`, danger border, error text replaces hint. |
| `class?` | Native input attribute; extra classes for the input itself. |
| `rootClass?` | string. Extra classes for the wrapper that stacks label, input and message. |
| `labelClass?` | string. Extra classes for the visible label. |
| `messageClass?` | string. Extra classes for the hint/error message. |

Part classes append to the default classes and are reactive; they never replace
defaults or create elements that would otherwise be absent.

## Behavior

Extends native input attributes. Required marker is visual plus native `required`.

Generated IDs are unique per instance (`field-<unique-id>`), so two fields with
the same label never share a label/message target. A provided `id` is used as
given, including for its `<id>-message` element.
