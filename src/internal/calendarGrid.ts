import {
  addDays,
  addMonths,
  daysInMonth,
  formatIsoDate,
  formatIsoMonth,
  parseIsoDate,
  parseIsoMonth,
  weekdayOf,
  type DateParts,
} from './isoDate';

export const DAYS_PER_WEEK = 7;
export const FALLBACK_MONTH = { year: 1970, month: 1 };

interface LocaleWithWeekInfo extends Intl.Locale {
  getWeekInfo?: () => { firstDay: number };
  weekInfo?: { firstDay: number };
}

/** First day of the week for a BCP 47 locale (0 for Sunday through 6 for Saturday), falling back to Monday. */
export function weekStartForLocale(locale: string): number {
  try {
    const info = new Intl.Locale(locale) as LocaleWithWeekInfo;
    const firstDay = info.getWeekInfo?.().firstDay ?? info.weekInfo?.firstDay;
    if (typeof firstDay === 'number' && firstDay >= 1 && firstDay <= 7) {
      return firstDay % DAYS_PER_WEEK;
    }
  } catch {
    // Fall back to Monday for invalid locale tags.
  }
  return 1;
}

export interface WeekdayHeader {
  weekday: number;
  long: string;
  short: string;
}

export function weekdayHeaders(locale: string, weekStartsOn: number): WeekdayHeader[] {
  const longFormat = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  const shortFormat = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  return Array.from({ length: DAYS_PER_WEEK }, (_, offset) => {
    const weekday = (weekStartsOn + offset) % DAYS_PER_WEEK;
    // 2023-01-01 was a Sunday.
    const sample = new Date(Date.UTC(2023, 0, 1 + weekday));
    return { weekday, long: longFormat.format(sample), short: shortFormat.format(sample) };
  });
}

/** Day labels use the Gregorian calendar whatever the locale, because the grid and its values are Gregorian. */
export function dayLabelFormat(locale: string) {
  return new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    dateStyle: 'full',
    timeZone: 'UTC',
  });
}

export function monthTitle(locale: string, firstDay: DateParts): string {
  return new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate(firstDay));
}

export function monthNavigationBounds(
  shownMonth: string,
  minDate?: DateParts,
  maxDate?: DateParts,
): { previousDisabled: boolean; nextDisabled: boolean } {
  return {
    previousDisabled:
      minDate !== undefined && shownMonth <= formatIsoMonth(minDate.year, minDate.month),
    nextDisabled:
      maxDate !== undefined && shownMonth >= formatIsoMonth(maxDate.year, maxDate.month),
  };
}

export function deriveCalendarMonth(
  month: string,
  weekStartsOn: number,
  min?: string,
  max?: string,
) {
  const shown = parseIsoMonth(month) ?? FALLBACK_MONTH;
  const shownMonth = formatIsoMonth(shown.year, shown.month);
  const firstDay: DateParts = { year: shown.year, month: shown.month, day: 1 };
  const minDate = min ? parseIsoDate(min) : undefined;
  const maxDate = max ? parseIsoDate(max) : undefined;
  const totalDays = daysInMonth(shown.year, shown.month);
  const weeks = buildWeeks(weekOffset(firstDay, weekStartsOn), totalDays);
  const { previousDisabled, nextDisabled } = monthNavigationBounds(shownMonth, minDate, maxDate);
  return {
    shown,
    shownMonth,
    firstDay,
    minDate,
    maxDate,
    totalDays,
    weeks,
    previousDisabled,
    nextDisabled,
  };
}

export type DerivedCalendarMonth = ReturnType<typeof deriveCalendarMonth>;

export function stepMonthInRange(
  calendar: Pick<DerivedCalendarMonth, 'firstDay' | 'previousDisabled' | 'nextDisabled'>,
  amount: number,
): string | undefined {
  if ((amount < 0 && calendar.previousDisabled) || (amount > 0 && calendar.nextDisabled)) {
    return undefined;
  }
  const moved = addMonths(calendar.firstDay, amount);
  return formatIsoMonth(moved.year, moved.month);
}

export function localTodayIso(): string {
  const now = new Date();
  return formatIsoDate({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
}

export function clampToRange(date: DateParts, min?: DateParts, max?: DateParts): DateParts {
  const iso = formatIsoDate(date);
  if (min && iso < formatIsoDate(min)) {
    return min;
  }
  if (max && iso > formatIsoDate(max)) {
    return max;
  }
  return date;
}

export function weekOffset(date: DateParts, weekStartsOn: number): number {
  return (weekdayOf(date) - weekStartsOn + DAYS_PER_WEEK) % DAYS_PER_WEEK;
}

export function targetForKey(
  key: string,
  from: DateParts,
  weekStartsOn: number,
): DateParts | undefined {
  switch (key) {
    case 'ArrowLeft':
      return addDays(from, -1);
    case 'ArrowRight':
      return addDays(from, 1);
    case 'ArrowUp':
      return addDays(from, -DAYS_PER_WEEK);
    case 'ArrowDown':
      return addDays(from, DAYS_PER_WEEK);
    case 'Home':
      return addDays(from, -weekOffset(from, weekStartsOn));
    case 'End':
      return addDays(from, DAYS_PER_WEEK - 1 - weekOffset(from, weekStartsOn));
    case 'PageUp':
      return addMonths(from, -1);
    case 'PageDown':
      return addMonths(from, 1);
    default:
      return undefined;
  }
}

export function utcDate({ year, month, day }: DateParts): Date {
  return new Date(Date.UTC(year, month - 1, day));
}

export function buildWeeks(
  leadingBlanks: number,
  totalDays: number,
): Array<Array<number | undefined>> {
  const cells: Array<number | undefined> = [
    ...Array.from({ length: leadingBlanks }, () => undefined),
    ...Array.from({ length: totalDays }, (_, index) => index + 1),
  ];
  while (cells.length % DAYS_PER_WEEK !== 0) {
    cells.push(undefined);
  }
  return Array.from({ length: cells.length / DAYS_PER_WEEK }, (_, index) =>
    cells.slice(index * DAYS_PER_WEEK, (index + 1) * DAYS_PER_WEEK),
  );
}

/** True when an ISO date falls before `min` or after `max`. Empty limits are ignored. */
export function isOutsideRange(iso: string, min?: string, max?: string): boolean {
  if (min !== undefined && min !== '' && iso < min) {
    return true;
  }
  return max !== undefined && max !== '' && iso > max;
}

export function dayCellClassName(selected: boolean, isToday: boolean): string {
  if (selected) {
    return 'btn btn-sm btn-square purpose-picker-selected size-9 tabular-nums';
  }
  if (isToday) {
    return 'btn btn-sm btn-square btn-ghost size-9 font-semibold tabular-nums text-(--color-primary-ink,var(--color-primary))';
  }
  return 'btn btn-sm btn-square btn-ghost size-9 tabular-nums';
}

/** First day of the month, as `YYYY-MM-DD`, that lies inside `min` and `max`. Undefined when the whole month is outside them. */
export function firstEnabledDay(
  year: number,
  month: number,
  totalDays: number,
  min?: string,
  max?: string,
): string | undefined {
  for (let day = 1; day <= totalDays; day += 1) {
    const iso = formatIsoDate({ year, month, day });
    if (!isOutsideRange(iso, min, max)) {
      return iso;
    }
  }
  return undefined;
}
