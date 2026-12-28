const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;

export interface TimeParts {
  hour: number;
  minute: number;
}

export interface TimeCellOption {
  value: number;
  disabled: boolean;
}

export function parseTime(value: string): TimeParts | undefined {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) {
    return undefined;
  }
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour >= HOURS_PER_DAY || minute < 0 || minute >= MINUTES_PER_HOUR) {
    return undefined;
  }
  return { hour, minute };
}

export function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function toTotalMinutes(hour: number, minute: number): number {
  return hour * MINUTES_PER_HOUR + minute;
}

export function buildMinuteOptions(step: number): number[] {
  const safeStep = Number.isInteger(step) && step >= 1 && step <= MINUTES_PER_HOUR ? step : 5;
  return Array.from(
    { length: Math.ceil(MINUTES_PER_HOUR / safeStep) },
    (_, index) => index * safeStep,
  );
}

export function isWithinRange(
  hour: number,
  minute: number,
  minTotal: number,
  maxTotal: number,
): boolean {
  const total = toTotalMinutes(hour, minute);
  return total >= minTotal && total <= maxTotal;
}

export function clampMinuteForHour(
  hour: number,
  preferredMinute: number,
  minuteOptions: number[],
  minTotal: number,
  maxTotal: number,
): number {
  const allowed = minuteOptions.filter((minute) => isWithinRange(hour, minute, minTotal, maxTotal));
  if (allowed.length === 0) {
    return Math.min(MINUTES_PER_HOUR - 1, Math.max(0, minTotal - hour * MINUTES_PER_HOUR));
  }
  if (allowed.includes(preferredMinute)) {
    return preferredMinute;
  }
  return allowed.reduce((closest, candidate) =>
    Math.abs(candidate - preferredMinute) < Math.abs(closest - preferredMinute)
      ? candidate
      : closest,
  );
}

export function deriveTimeState(
  value: string,
  min: string,
  max: string,
  minuteStep: number,
  pickedHour: number | null,
) {
  const parsedValue = parseTime(value);
  const parsedMin = parseTime(min) ?? { hour: 0, minute: 0 };
  const parsedMax = parseTime(max) ?? { hour: 23, minute: 59 };
  const minTotal = toTotalMinutes(parsedMin.hour, parsedMin.minute);
  const maxTotal = toTotalMinutes(parsedMax.hour, parsedMax.minute);
  const minuteOptions = buildMinuteOptions(minuteStep);

  const hourChoices: TimeCellOption[] = Array.from({ length: HOURS_PER_DAY }, (_, hour) => ({
    value: hour,
    disabled: !minuteOptions.some((minute) => isWithinRange(hour, minute, minTotal, maxTotal)),
  }));

  const firstEnabledHour = hourChoices.find((choice) => !choice.disabled)?.value ?? 0;
  const selectedHour = pickedHour ?? parsedValue?.hour;
  const activeHour = selectedHour ?? firstEnabledHour;

  const minuteChoices: TimeCellOption[] = minuteOptions.map((minute) => ({
    value: minute,
    disabled: !isWithinRange(activeHour, minute, minTotal, maxTotal),
  }));

  const triggerText = parsedValue ? formatTime(parsedValue.hour, parsedValue.minute) : '—';

  return {
    parsedValue,
    minTotal,
    maxTotal,
    minuteOptions,
    hourChoices,
    minuteChoices,
    selectedHour,
    activeHour,
    triggerText,
  };
}
