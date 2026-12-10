# select

- Reference implementation: `src/components/ui/select/Select.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `label*` | string |
| `hint?` | string |
| `error?` | string |
| `class?` | Native select attribute; extra classes for the select itself. |
| `rootClass?` | string. Extra classes for the wrapper that stacks label, control and message. |
| `labelClass?` | string. Extra classes for the visible label. |
| `messageClass?` | string. Extra classes for the hint/error message. |
| `iconClass?` | string. Extra classes for the dropdown chevron; positioning defaults stay. |

Part classes append to the default classes and are reactive; they never replace
defaults or change the label/hint/error contract.

## Behavior

Extends native select attributes. Same label/hint/error contract as TextField.

Generated IDs are unique per instance; a provided `id` is used as given, with
`<id>-message` for the hint/error element.
