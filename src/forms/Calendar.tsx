import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { TbChevronLeft, TbChevronRight } from 'react-icons/tb';
import {
  addMonths,
  daysInMonth,
  formatIsoDate,
  formatIsoMonth,
  parseIsoDate,
  parseIsoMonth,
  type DateParts,
} from '../internal/isoDate';
import {
  FALLBACK_MONTH,
  buildWeeks,
  clampToRange,
  dayLabelFormat,
  firstEnabledDay,
  isOutsideRange,
  localTodayIso,
  targetForKey,
  utcDate,
  weekOffset,
  weekStartForLocale,
  weekdayHeaders,
} from '../internal/calendarGrid';

export interface CalendarProps {
  /** Selected day as `YYYY-MM-DD`. Use an empty string for no selection. */
  value: string;
  /** Called with the activated day as `YYYY-MM-DD`. */
  onValueChange: (value: string) => void;
  /** Month on show as `YYYY-MM`. */
  month: string;
  /** Called with the new month as `YYYY-MM` when the month buttons, PageUp, PageDown or an arrow key moves it. */
  onMonthChange: (month: string) => void;
  /** Earliest selectable day as `YYYY-MM-DD`. Earlier days are disabled. */
  min?: string;
  /** Latest selectable day as `YYYY-MM-DD`. Later days are disabled. */
  max?: string;
  /**
   * BCP 47 tag for the month and weekday names.
   *
   * @default "en"
   */
  locale?: string;
  /**
   * First day of the week, 0 for Sunday through 6 for Saturday. Defaults to the locale's first day of the week, falling back to Monday.
   */
  weekStartsOn?: number;
  /**
   * Accessible name of the button that shows the previous month.
   *
   * @default "Previous month"
   */
  previousLabel?: string;
  /**
   * Accessible name of the button that shows the next month.
   *
   * @default "Next month"
   */
  nextLabel?: string;
}

interface MonthHeaderProps {
  headingId: string;
  locale: string;
  firstDay: DateParts;
  previousLabel: string;
  nextLabel: string;
  onStep: (amount: number) => void;
}

function MonthHeader({
  headingId,
  locale,
  firstDay,
  previousLabel,
  nextLabel,
  onStep,
}: MonthHeaderProps) {
  const title = new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate(firstDay));

  return (
    <div className="flex items-center justify-between gap-2">
      <button
        aria-label={previousLabel}
        className="btn btn-ghost btn-sm btn-square"
        onClick={() => onStep(-1)}
        type="button"
      >
        <TbChevronLeft aria-hidden="true" className="size-4" />
      </button>
      <h2 aria-live="polite" className="text-sm font-semibold" id={headingId}>
        {title}
      </h2>
      <button
        aria-label={nextLabel}
        className="btn btn-ghost btn-sm btn-square"
        onClick={() => onStep(1)}
        type="button"
      >
        <TbChevronRight aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

interface DayNavigationOptions {
  shownMonth: string;
  minDate?: DateParts;
  maxDate?: DateParts;
  weekStartsOn: number;
  onMonthChange: (month: string) => void;
}

/** Moves focus between days. A target in another month is focused once that month has rendered. */
function useDayNavigation({
  shownMonth,
  minDate,
  maxDate,
  weekStartsOn,
  onMonthChange,
}: DayNavigationOptions) {
  const gridRef = useRef<HTMLTableElement>(null);
  const pendingFocus = useRef<string | undefined>(undefined);

  const focusDay = (iso: string) => {
    const button = gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`);
    button?.focus();
    return button !== null && button !== undefined;
  };

  useEffect(() => {
    const wanted = pendingFocus.current;
    if (wanted && focusDay(wanted)) {
      pendingFocus.current = undefined;
    }
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, day: DateParts) => {
    const target = targetForKey(event.key, day, weekStartsOn);
    if (!target) {
      return;
    }
    event.preventDefault();
    const destination = clampToRange(target, minDate, maxDate);
    const destinationIso = formatIsoDate(destination);
    if (destinationIso.startsWith(shownMonth)) {
      focusDay(destinationIso);
      return;
    }
    pendingFocus.current = destinationIso;
    onMonthChange(formatIsoMonth(destination.year, destination.month));
  };

  return { gridRef, handleKeyDown };
}

function WeekdayRow({ locale, weekStartsOn }: { locale: string; weekStartsOn: number }) {
  return (
    <tr>
      {weekdayHeaders(locale, weekStartsOn).map(({ weekday, long, short }) => (
        <th
          className="size-9 p-0 text-center text-xs font-normal text-base-content/70"
          key={weekday}
          scope="col"
        >
          <abbr className="no-underline" title={long}>
            {short}
          </abbr>
        </th>
      ))}
    </tr>
  );
}

interface DayCellProps {
  date: DateParts;
  label: string;
  selected: boolean;
  isToday: boolean;
  disabled: boolean;
  tabbable: boolean;
  onSelect: (iso: string) => void;
  onFocusDay: (iso: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, day: DateParts) => void;
}

function dayCellClassName(selected: boolean, isToday: boolean): string {
  if (selected) {
    return 'btn btn-sm btn-square purpose-picker-selected size-9 tabular-nums';
  }
  if (isToday) {
    return 'btn btn-sm btn-square btn-ghost size-9 font-semibold tabular-nums text-(--color-primary-ink,var(--color-primary))';
  }
  return 'btn btn-sm btn-square btn-ghost size-9 tabular-nums';
}

function DayCell({
  date,
  label,
  selected,
  isToday,
  disabled,
  tabbable,
  onSelect,
  onFocusDay,
  onKeyDown,
}: DayCellProps) {
  const iso = formatIsoDate(date);
  return (
    <td aria-selected={selected} className="p-0 text-center">
      <button
        aria-current={isToday ? 'date' : undefined}
        aria-label={label}
        className={dayCellClassName(selected, isToday)}
        data-date={iso}
        disabled={disabled}
        onClick={() => onSelect(iso)}
        onFocus={() => onFocusDay(iso)}
        onKeyDown={(event) => onKeyDown(event, date)}
        tabIndex={tabbable ? 0 : -1}
        type="button"
      >
        {date.day}
      </button>
    </td>
  );
}

interface TabStopOptions {
  shown: { year: number; month: number };
  shownMonth: string;
  totalDays: number;
  value: string;
  min?: string;
  max?: string;
}

/** The one day in the tab order: the day that last had focus, else the selected day, else the first enabled day. */
function useTabStop({ shown, shownMonth, totalDays, value, min, max }: TabStopOptions) {
  const [focusedDay, setFocusedDay] = useState('');
  const isEnabledInMonth = (iso: string) =>
    iso.startsWith(shownMonth) && !isOutsideRange(iso, min, max);
  const candidate = [focusedDay, value].find((iso) => isEnabledInMonth(iso));
  const tabStop = candidate ?? firstEnabledDay(shown.year, shown.month, totalDays, min, max);

  return { tabStop, setFocusedDay };
}

/**
 * Month grid that picks one day. Values are ISO strings (`YYYY-MM-DD`), like `DatePicker`. Only one day is in the tab order. Arrow keys move by a day or a week, Home and End go to the start and end of the week, and PageUp and PageDown change the month.
 *
 * @example
 * ```tsx
 * <Calendar
 *   locale="en-GB"
 *   month={month}
 *   onMonthChange={setMonth}
 *   onValueChange={setDate}
 *   value={date}
 * />
 * ```
 *
 * @intent calendar, month view, date grid
 */
export function Calendar({
  value,
  onValueChange,
  month,
  onMonthChange,
  min,
  max,
  locale = 'en',
  weekStartsOn,
  previousLabel = 'Previous month',
  nextLabel = 'Next month',
}: CalendarProps) {
  const headingId = useId();
  const [todayIso] = useState(localTodayIso);
  const resolvedWeekStart = weekStartsOn ?? weekStartForLocale(locale);

  const shown = parseIsoMonth(month) ?? FALLBACK_MONTH;
  const shownMonth = formatIsoMonth(shown.year, shown.month);
  const firstDay: DateParts = { year: shown.year, month: shown.month, day: 1 };
  const minDate = min ? parseIsoDate(min) : undefined;
  const maxDate = max ? parseIsoDate(max) : undefined;
  const { gridRef, handleKeyDown } = useDayNavigation({
    shownMonth,
    minDate,
    maxDate,
    weekStartsOn: resolvedWeekStart,
    onMonthChange,
  });
  const totalDays = daysInMonth(shown.year, shown.month);
  const { tabStop, setFocusedDay } = useTabStop({ shown, shownMonth, totalDays, value, min, max });
  const dayFormat = dayLabelFormat(locale);
  const weeks = buildWeeks(weekOffset(firstDay, resolvedWeekStart), totalDays);

  const handleStep = (amount: number) => {
    const moved = addMonths(firstDay, amount);
    onMonthChange(formatIsoMonth(moved.year, moved.month));
  };

  return (
    <div className="inline-flex flex-col gap-2">
      <MonthHeader
        firstDay={firstDay}
        headingId={headingId}
        locale={locale}
        nextLabel={nextLabel}
        onStep={handleStep}
        previousLabel={previousLabel}
      />
      <table aria-labelledby={headingId} className="border-collapse" ref={gridRef} role="grid">
        <thead>
          <WeekdayRow locale={locale} weekStartsOn={resolvedWeekStart} />
        </thead>
        <tbody>
          {weeks.map((week, weekIndex) => (
            <tr key={weekIndex}>
              {week.map((dayNumber, dayIndex) => {
                if (dayNumber === undefined) {
                  return <td aria-hidden="true" key={dayIndex} />;
                }
                const date: DateParts = { year: shown.year, month: shown.month, day: dayNumber };
                const iso = formatIsoDate(date);
                return (
                  <DayCell
                    date={date}
                    disabled={isOutsideRange(iso, min, max)}
                    isToday={iso === todayIso}
                    key={iso}
                    label={dayFormat.format(utcDate(date))}
                    onFocusDay={setFocusedDay}
                    onKeyDown={handleKeyDown}
                    onSelect={onValueChange}
                    selected={iso === value}
                    tabbable={iso === tabStop}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
