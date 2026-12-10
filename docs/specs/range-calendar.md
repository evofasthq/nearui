# range-calendar

- Reference implementation: `packages/solid/src/ui/range-calendar/RangeCalendar.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)
- Reuses the shared grid helpers from `../calendar/Calendar`.

## Props

| Prop | Type / contract |
| --- | --- |
| `value?` | `{from: Date \| null, to: Date \| null}`. Controlled range. Omit to let the component own it. |
| `defaultValue?` | `{from: Date \| null, to: Date \| null}`. Initial range for uncontrolled usage. |
| `defaultMonth?` | `Date`. First month shown when no value is selected. |
| `onChange?` | `(range: {from: Date, to: Date \| null}) => void`. Called on every completed click. |
| `onMonthChange?` | `(month: Date) => void`. Called with the first day of the leading month when paging or jumping. |
| `numberOfMonths?` | `1 \| 2` (default `2`). Months rendered side by side; navigation shifts the whole block. |
| `label?` | string (default `"Calendar range"`). Accessible name for each grid. |
| `weekStartsOn?` | `0 \| 1` (default `0`). |
| `yearRange?`, `selectClass?`, `headerClass?`, `monthLabelClass?`, `navButtonClass?`, `weekdayClass?`, `dayClass?`, `class?` | Same contract as Calendar. |

## Behavior

Two month grids sit side by side (one when `numberOfMonths` is 1); they stack vertically on narrow containers. Prev/next buttons and the month/year selects move the leading month; the second grid always shows the following month.

Selection: first click sets `from` (`to` stays `null`, that day is the single selected cell). Second click at or after `from` sets `to`; a click before `from` swaps the pair so the earlier day becomes `from`. A third click starts a new range. Days strictly between `from` and `to` render with the in-range treatment; both endpoints render selected. Every cell keeps a full localized date as its accessible name, so endpoints and in-range days remain distinguishable beyond colour.

Keyboard navigation matches Calendar (arrows, Home/End, PageUp/PageDown, roving tab stop across both grids). Enter/Space on a focused day selects it exactly like a click.
