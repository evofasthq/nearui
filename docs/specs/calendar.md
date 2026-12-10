# calendar

- Reference implementation: `packages/solid/src/ui/calendar/Calendar.tsx`
- Tokens: `@nearui/tokens` (`--aui-*` only, no literals)
- Shared grid helpers live here; RangeCalendar reuses them.

## Props

| Prop | Type / contract |
| --- | --- |
| `value?` | `Date \| null`. Controlled selected date. Omit to let the calendar own it. |
| `defaultValue?` | `Date`. Initial selected date for uncontrolled usage. |
| `defaultMonth?` | `Date`. Month shown when no value is selected. |
| `onChange?` | `(date: Date) => void`. Called with the selected day. |
| `onMonthChange?` | `(month: Date) => void`. Called with the first day of the month when paging, crossing a month from the grid, or jumping via the month/year selects. |
| `label?` | string (default `"Calendar"`). Accessible name for the grid. |
| `weekStartsOn?` | `0 \| 1` (default `0`). First day of the week: Sunday or Monday. |
| `yearRange?` | `{past: number, future: number}` (default `{past: 10, future: 10}`). Year select spans the visible year minus `past` through plus `future`, inclusive. |
| `selectClass?` | string. Extra classes for the month/year selects in the header. |
| `headerClass?` / `monthLabelClass?` / `navButtonClass?` / `weekdayClass?` / `dayClass?` / `class?` | string. Extra classes per part; defaults stay. |

## Behavior

Renders a full six-week grid with `role=grid`, `row`, `columnheader`, and `gridcell` semantics. Arrow keys move by day or week, Home/End jump within the week, PageUp/PageDown change month. The focused date is the single tab stop; adjacent-month days are selectable, and moving focus across a month boundary pages the grid.

The header carries native month and year selects (`aria-label` "Month"/"Year") beside the previous/next buttons. Changing either jumps the visible month and fires `onMonthChange`; the day focus follows the visible month's same day-of-month clamped to its length (for example 31 January jumping to February lands on 28/29 February). The selects take no tab stop away from the grid: Tab reaches prev button, month select, year select, next button, then the focused day.

Disabled state is not part of this component; consumers that need it wrap or gate interaction themselves.
