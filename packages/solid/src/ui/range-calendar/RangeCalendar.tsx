import { createEffect, createMemo, createSignal, For } from "solid-js";
import { ChevronDown, ChevronLeft, ChevronRight } from "@lucide/solid";
import {
  addDays,
  dateKey,
  dayLabel,
  monthGrid,
  monthName,
  monthYearLabel,
  shiftMonth,
  startOfDay,
  startOfMonth,
  weekdayNames,
  yearOptions,
} from "../calendar/grid";

export type DateRange = { from: Date | null; to: Date | null };

export type RangeCalendarProps = {
  /** Controlled range. Omit to let the component own it. */
  value?: DateRange;
  defaultValue?: DateRange;
  /** Leading month shown when no value is selected. */
  defaultMonth?: Date;
  onChange?: (range: { from: Date; to: Date | null }) => void;
  onMonthChange?: (month: Date) => void;
  /** Months rendered side by side; navigation shifts the whole block. */
  numberOfMonths?: 1 | 2;
  label?: string;
  /** First day of the week: 0 for Sunday, 1 for Monday. */
  weekStartsOn?: 0 | 1;
  /**
   * Years offered by the header year select around the visible year:
   * `past` years behind through `future` years ahead.
   */
  yearRange?: { past: number; future: number };
  class?: string;
  /** Extra classes for the header row. */
  headerClass?: string;
  /** Extra classes for the month/year selects. */
  monthLabelClass?: string;
  /** Extra classes for the month/year selects in the header. */
  selectClass?: string;
  /** Extra classes added to the previous/next month buttons. */
  navButtonClass?: string;
  /** Extra classes for the weekday column headers. */
  weekdayClass?: string;
  /** Extra classes added to every day cell. */
  dayClass?: string;
  /** Extra classes added to days strictly inside the selected range. */
  inRangeClass?: string;
};

const MONTHS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export function RangeCalendar(props: RangeCalendarProps) {
  const initial =
    props.defaultValue?.from ?? props.defaultMonth ?? new Date();
  const [internalValue, setInternalValue] = createSignal<DateRange>(
    props.defaultValue ?? { from: null, to: null },
  );
  const [anchorMonth, setAnchorMonth] = createSignal(startOfMonth(initial));
  const [focused, setFocused] = createSignal(startOfDay(initial));

  const range = (): DateRange => {
    if (props.value === undefined) return internalValue();
    return {
      from: props.value.from ? startOfDay(props.value.from) : null,
      to: props.value.to ? startOfDay(props.value.to) : null,
    };
  };

  const focusedKey = () => dateKey(focused());
  const fromKey = () => {
    const from = range().from;
    return from ? dateKey(from) : undefined;
  };
  const toKey = () => {
    const to = range().to;
    return to ? dateKey(to) : undefined;
  };
  const todayKey = dateKey(startOfDay(new Date()));

  createEffect(
    () => props.value?.from,
    (from) => {
      if (!from) return;
      const day = startOfDay(from);
      setFocused(day);
      setAnchorMonth(startOfMonth(day));
    },
  );

  const monthCount = () => props.numberOfMonths ?? 2;
  const visibleMonths = createMemo(() =>
    Array.from({ length: monthCount() }, (_, i) =>
      new Date(anchorMonth().getFullYear(), anchorMonth().getMonth() + i, 1),
    ),
  );

  const weekdayLabels = createMemo(() => weekdayNames(props.weekStartsOn ?? 0));
  const years = createMemo(() => {
    const r = props.yearRange ?? { past: 10, future: 10 };
    return yearOptions(anchorMonth(), r.past, r.future);
  });

  const cellRefs = new Map<string, HTMLButtonElement>();

  const goToMonth = (month: Date) => {
    const next = startOfMonth(month);
    setAnchorMonth(next);
    setFocused(startOfDay(next));
    props.onMonthChange?.(next);
  };

  const changeMonth = (amount: number) =>
    goToMonth(
      new Date(anchorMonth().getFullYear(), anchorMonth().getMonth() + amount, 1),
    );

  const jumpTo = (year: number, monthIndex: number) => {
    const current = anchorMonth();
    const target = new Date(year, monthIndex, 1);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    const day = Math.min(current.getDate(), lastDay);
    setAnchorMonth(target);
    setFocused(new Date(target.getFullYear(), target.getMonth(), day));
    props.onMonthChange?.(target);
  };

  const isMonthVisible = (day: Date) =>
    visibleMonths().some(
      (m) => m.getFullYear() === day.getFullYear() && m.getMonth() === day.getMonth(),
    );

  const focusDate = (date: Date) => {
    const day = startOfDay(date);
    setFocused(day);
    if (!isMonthVisible(day)) {
      const month = startOfMonth(day);
      setAnchorMonth(month);
      props.onMonthChange?.(month);
    }
    queueMicrotask(() => cellRefs.get(dateKey(day))?.focus());
  };

  const select = (date: Date) => {
    const day = startOfDay(date);
    setFocused(day);
    const current = range();
    let next: { from: Date; to: Date | null };
    if (!current.from || (current.from && current.to)) {
      next = { from: day, to: null };
    } else if (day.getTime() >= current.from.getTime()) {
      next = { from: current.from, to: day };
    } else {
      next = { from: day, to: current.from };
    }
    if (props.value === undefined) setInternalValue(next);
    props.onChange?.(next);
  };

  const handleDayKeyDown = (event: KeyboardEvent, day: Date) => {
    const weekStart = props.weekStartsOn ?? 0;
    const weekdayOffset = (day.getDay() - weekStart + 7) % 7;
    let next: Date | undefined;

    if (event.key === "ArrowLeft") next = addDays(day, -1);
    else if (event.key === "ArrowRight") next = addDays(day, 1);
    else if (event.key === "ArrowUp") next = addDays(day, -7);
    else if (event.key === "ArrowDown") next = addDays(day, 7);
    else if (event.key === "Home") next = addDays(day, -weekdayOffset);
    else if (event.key === "End") next = addDays(day, 6 - weekdayOffset);
    else if (event.key === "PageUp") next = shiftMonth(day, -1);
    else if (event.key === "PageDown") next = shiftMonth(day, 1);

    if (!next) return;
    event.preventDefault();
    focusDate(next);
  };

  const selectClass =
    "ds-ring-inside relative h-7 cursor-pointer appearance-none rounded-md border border-control-border bg-surface pr-6 pl-2 text-sm text-ink shadow-card pointer-coarse:h-(--aui-control-sm)";

  const renderMonth = (month: Date) => {
    const days = monthGrid(month, props.weekStartsOn ?? 0);
    const weeks = Array.from({ length: 6 }, (_, i) => days.slice(i * 7, i * 7 + 7));
    return (
      <div role="grid" aria-label={`${props.label ?? "Calendar range"}, ${monthYearLabel(month)}`} class="w-full">
        <div role="row" class="grid grid-cols-7 pb-1">
          <For each={weekdayLabels()}>
            {(weekday) => (
              <div role="columnheader" class={`text-center text-xs font-medium text-muted ${props.weekdayClass ?? ""}`}>
                {weekday}
              </div>
            )}
          </For>
        </div>
        <For each={weeks}>
          {(week) => (
            <div role="row" class="grid grid-cols-7">
              <For each={week}>
                {(day) => {
                  const key = dateKey(day);
                  const r = range();
                  const isEndpoint = () => fromKey() === key || toKey() === key;
                  const isInRange = () => {
                    if (!r.from || !r.to) return false;
                    const t = day.getTime();
                    return t > r.from.getTime() && t < r.to.getTime();
                  };
                  const isToday = () => todayKey === key;
                  const inMonth = () =>
                    day.getMonth() === month.getMonth() && day.getFullYear() === month.getFullYear();
                  const stateClass = () => {
                    if (isEndpoint()) return "bg-primary font-medium text-on-primary";
                    if (isInRange()) return `bg-subtle text-ink hover:bg-border ${props.inRangeClass ?? ""}`;
                    if (isToday()) return "border border-border-strong text-ink hover:bg-subtle";
                    if (!inMonth()) return "text-placeholder hover:bg-subtle";
                    return "text-ink hover:bg-subtle";
                  };

                  return (
                    <button
                      ref={(element) => {
                        if (element) cellRefs.set(key, element);
                        else cellRefs.delete(key);
                      }}
                      type="button"
                      role="gridcell"
                      aria-selected={(isEndpoint() ? "true" : "false")}
                      aria-current={isToday() ? "date" : undefined}
                      aria-label={dayLabel(day)}
                      tabindex={focusedKey() === key ? 0 : -1}
                      class={`ds-ring ds-press mx-auto flex h-8 w-full cursor-pointer items-center justify-center rounded-sm text-sm select-none pointer-coarse:h-10 focus-visible:z-10 ${stateClass()} ${props.dayClass ?? ""}`}
                      onClick={() => select(day)}
                      onKeyDown={(event) => handleDayKeyDown(event, day)}
                    >
                      {day.getDate()}
                    </button>
                  );
                }}
              </For>
            </div>
          )}
        </For>
      </div>
    );
  };

  return (
    <div class={`w-full ${props.class ?? ""}`}>
      <div class={`flex items-center justify-between gap-2 pb-2 ${props.headerClass ?? ""}`}>
        <button
          type="button"
          aria-label="Previous month"
          class={`ds-ring ds-press inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted select-none pointer-coarse:h-9 pointer-coarse:w-9 hover:bg-subtle hover:text-ink ${props.navButtonClass ?? ""}`}
          onClick={() => changeMonth(-1)}
        >
          <ChevronLeft size={14} aria-hidden="true" />
        </button>
        <div aria-live="polite" class={`flex min-w-0 items-center justify-center gap-1 ${props.monthLabelClass ?? ""}`}>
          <span class="relative inline-flex">
            <select
              aria-label="Month"
              class={`${selectClass} ${props.selectClass ?? ""}`}
              value={anchorMonth().getMonth()}
              onChange={(event) => jumpTo(anchorMonth().getFullYear(), Number(event.currentTarget.value))}
            >
              <For each={MONTHS}>
                {(monthIndex) => <option value={monthIndex}>{monthName(new Date(2024, monthIndex, 1))}</option>}
              </For>
            </select>
            <ChevronDown size={12} stroke-width={3} aria-hidden="true" class="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted" />
          </span>
          <span class="relative inline-flex">
            <select
              aria-label="Year"
              class={`${selectClass} ${props.selectClass ?? ""}`}
              value={anchorMonth().getFullYear()}
              onChange={(event) => jumpTo(Number(event.currentTarget.value), anchorMonth().getMonth())}
            >
              <For each={years()}>
                {(year) => <option value={year}>{year}</option>}
              </For>
            </select>
            <ChevronDown size={12} stroke-width={3} aria-hidden="true" class="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted" />
          </span>
        </div>
        <button
          type="button"
          aria-label="Next month"
          class={`ds-ring ds-press inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted select-none pointer-coarse:h-9 pointer-coarse:w-9 hover:bg-subtle hover:text-ink ${props.navButtonClass ?? ""}`}
          onClick={() => changeMonth(1)}
        >
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
      <div class="grid gap-6 sm:grid-cols-2">
        <For each={visibleMonths()}>{(month) => renderMonth(month)}</For>
      </div>
    </div>
  );
}
