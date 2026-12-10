# combobox

- Reference implementation: `src/components/ui/combobox/Combobox.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `options*` | `{ value, label, disabled? }[]` |
| `value?` | string \| null. Controlled selection; omit to let the component own it. |
| `defaultValue?` | string \| null. Initial selection for uncontrolled usage. |
| `onChange?` | `(value: string \| null) => void` |
| `label*` | string. Visible label bound to the input and the listbox name. |
| `placeholder?` | string |
| `emptyMessage?` | string. Defaults to `No matches`. |
| `disabled?` | boolean |
| `id?` | string. Input id; other ids are generated. |
| `class?`, `labelClass?`, `inputClass?`, `iconClass?`, `panelClass?`, `listClass?`, `optionClass?`, `emptyClass?` | additional classes |

## Behavior

The input is a `role="combobox"` with `aria-haspopup="listbox"`,
`aria-autocomplete="list"`, and `aria-expanded` tracking the popup. Focus stays
in the input; `aria-activedescendant` names the highlighted option.

`aria-controls` names the `role="listbox"` element only while the popup is open,
so the reference is either absent or valid, never dangling. The listbox stays
mounted with the panel and holds the filtered options. When nothing matches it
renders zero options and the `role="status"` empty message appears beside it,
outside the listbox. A screen reader therefore hears an empty list plus the
status text, not a listbox that vanished.

Arrow keys wrap through enabled options, Enter selects, Escape closes without
selecting, and Tab closes. Disabled options are skipped by the keyboard and by
the active descendant.

## Customization

Class props augment the default classes; they never replace them. The `id`
lands on the input; the listbox id is generated and must stay on the listbox so
`aria-controls` keeps resolving. `emptyClass` styles the status message.

## Verification

Runtime check for the empty state (the case static markup cannot prove):

1. Render the combobox and type a query that matches nothing, e.g. `zzz`.
2. The input has `aria-expanded="true"` and `aria-controls` naming an element
   that exists and carries `role="listbox"`.
3. That listbox contains zero `role="option"` children and the `role="status"`
   message with `emptyMessage` is visible next to it.
4. `aria-activedescendant` is absent (nothing to point at) and focus stays in
   the input.
5. Clear the query: the same listbox now holds the matching options and
   `aria-activedescendant` names the highlighted one.