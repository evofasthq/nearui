/*
 * Shared date-grid math for Calendar and RangeCalendar. Pure helpers only:
 * no signals, no DOM, no framework imports beyond types.
 */

export const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const startOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1);

export const addDays = (date: Date, amount: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);

export const shiftMonth = (date: Date, amount: number) => {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
};

export const dateKey = (date: Date) =>
  `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

/** The 42 cells (6 weeks) covering the month containing `month`. */
export function monthGrid(month: Date, weekStartsOn: 0 | 1): Date[] {
  const monthStart = startOfMonth(month);
  const offset = (monthStart.getDay() - weekStartsOn + 7) % 7;
  const gridStart = addDays(monthStart, -offset);
  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
}

export function weekdayNames(weekStartsOn: 0 | 1): string[] {
  const sunday = new Date(2024, 0, 7);
  return Array.from({ length: 7 }, (_, index) =>
    addDays(sunday, (weekStartsOn + index) % 7).toLocaleDateString(undefined, {
      weekday: "short",
    }),
  );
}

export function monthName(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "long" });
}

export function monthYearLabel(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

export function dayLabel(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Years offered by the header year select around `anchor`:
 * anchor - past .. anchor + future, in the anchor's own year window.
 */
export function yearOptions(anchor: Date, past: number, future: number): number[] {
  const year = anchor.getFullYear();
  return Array.from({ length: past + future + 1 }, (_, i) => year - past + i);
}
