const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export interface DateParts {
  year: number;
  /** One-based month, 1 for January. */
  month: number;
  day: number;
}

function pad(value: number, length: number): string {
  return String(value).padStart(length, '0');
}

/** Parses `YYYY-MM-DD`; returns `undefined` for anything else, including dates that do not exist. */
export function parseIsoDate(value: string): DateParts | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return undefined;
  }
  const parts = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
  const normalised = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  const exists =
    normalised.getUTCFullYear() === parts.year &&
    normalised.getUTCMonth() === parts.month - 1 &&
    normalised.getUTCDate() === parts.day;
  return exists ? parts : undefined;
}

/** Parses `YYYY-MM`. */
export function parseIsoMonth(value: string): { year: number; month: number } | undefined {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) {
    return undefined;
  }
  const month = Number(match[2]);
  if (month < 1 || month > 12) {
    return undefined;
  }
  return { year: Number(match[1]), month };
}

export function formatIsoDate({ year, month, day }: DateParts): string {
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

export function formatIsoMonth(year: number, month: number): string {
  return `${pad(year, 4)}-${pad(month, 2)}`;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Day of the week for a date, 0 for Sunday. */
export function weekdayOf({ year, month, day }: DateParts): number {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function addDays(date: DateParts, amount: number): DateParts {
  const start = Date.UTC(date.year, date.month - 1, date.day);
  const moved = new Date(start + amount * MILLISECONDS_PER_DAY);
  return {
    year: moved.getUTCFullYear(),
    month: moved.getUTCMonth() + 1,
    day: moved.getUTCDate(),
  };
}

/** Moves by whole months and keeps the day of the month, clamped to the length of the target month. */
export function addMonths(date: DateParts, amount: number): DateParts {
  const monthIndex = date.year * 12 + (date.month - 1) + amount;
  const year = Math.floor(monthIndex / 12);
  const month = (monthIndex % 12) + 1;
  return { year, month, day: Math.min(date.day, daysInMonth(year, month)) };
}
