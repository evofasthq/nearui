# segmented-control

- Reference implementation: `src/components/ui/segmented-control/SegmentedControl.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)

## Props

| Prop | Type / contract |
| --- | --- |
| `options*` | `{ value, label, icon? }[]` |
| `value*` | string. Value of the selected segment; may not match any option. |
| `onChange*` | `(value: string) => void` |
| `label*` | string. Accessible name for the radiogroup. |
| `class?` | additional classes for the group |
| `optionClass?` | additional classes for every segment |

## Behavior

The group is a `role="radiogroup"` of `role="radio"` buttons with
`aria-checked`. Roving tabindex gives the group exactly one tab stop:

- a matching option is tabbable when `value` matches it;
- when `value` matches no option (empty or stale), the first option becomes the
  tab stop, so the group stays reachable by keyboard.

Arrow keys move to the next/previous option and select it (radio
auto-activation); Home and End jump to the first and last option. An empty
`options` array renders no tab stop and no radios.

## Customization

Class props augment the default classes; they never replace them, so the
`:focus-visible` ring and selected styling stay as shipped.

## Verification

Runtime check for an unmatched value (the case a screenshot cannot prove):

1. Render the group with `value=""` while options exist.
2. Tab into the group: focus must land on the first segment, and exactly one
   segment must have `tabindex="0"`.
3. Arrow Right must select the second segment and move focus to it; the tab
   stop must follow the selection.
4. Re-render with `value` set to a valid option: that segment is the tab stop
   and the first segment returns to `tabindex="-1"`.
