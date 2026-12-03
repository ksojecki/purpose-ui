import { addDays, addMonths, formatIsoDate, weekdayOf, type DateParts } from './isoDate';

export const DAYS_PER_WEEK = 7;
export const FALLBACK_MONTH = { year: 1970, month: 1 };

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

/** True when an ISO date falls before `min` or after `max`. ISO strings compare in date order. */
export function isOutsideRange(iso: string, min?: string, max?: string): boolean {
  if (min !== undefined && iso < min) {
    return true;
  }
  return max !== undefined && iso > max;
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
