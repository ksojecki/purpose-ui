import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { formatIsoDate, formatIsoMonth, type DateParts } from '../internal/isoDate';
import {
  clampToRange,
  dayCellClassName,
  dayLabelFormat,
  deriveCalendarMonth,
  firstEnabledDay,
  isOutsideRange,
  localTodayIso,
  monthTitle,
  stepMonthInRange,
  targetForKey,
  utcDate,
  weekStartForLocale,
  weekdayHeaders,
  type DerivedCalendarMonth,
} from '../internal/calendarGrid';
import { Icon } from '../internal/Icon';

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
  previousDisabled: boolean;
  nextDisabled: boolean;
  onStep: (amount: number) => void;
  onFocusFallback: () => void;
}

function MonthHeader({
  headingId,
  locale,
  firstDay,
  previousLabel,
  nextLabel,
  previousDisabled,
  nextDisabled,
  onStep,
  onFocusFallback,
}: MonthHeaderProps) {
  const previousRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const activatedButton = useRef<'previous' | 'next' | null>(null);

  useEffect(() => {
    const active = activatedButton.current;
    if (active === null) {
      return;
    }
    const disabledNow = active === 'previous' ? previousDisabled : nextDisabled;
    if (!disabledNow) {
      return;
    }
    activatedButton.current = null;
    const siblingDisabled = active === 'previous' ? nextDisabled : previousDisabled;
    const sibling = active === 'previous' ? nextRef.current : previousRef.current;
    if (!siblingDisabled && sibling) {
      sibling.focus();
    } else {
      onFocusFallback();
    }
  }, [previousDisabled, nextDisabled, onFocusFallback]);

  const stepFrom = (direction: 'previous' | 'next') => {
    const button = direction === 'previous' ? previousRef.current : nextRef.current;
    activatedButton.current = document.activeElement === button ? direction : null;
    onStep(direction === 'previous' ? -1 : 1);
  };

  return (
    <div className="flex items-center justify-between gap-2">
      <button
        aria-label={previousLabel}
        className="btn btn-ghost btn-sm btn-square"
        disabled={previousDisabled}
        onClick={() => stepFrom('previous')}
        ref={previousRef}
        type="button"
      >
        <Icon className="rtl:-scale-x-100" name="chevronLeft" />
      </button>
      <h2 aria-live="polite" className="text-sm font-semibold" id={headingId}>
        {monthTitle(locale, firstDay)}
      </h2>
      <button
        aria-label={nextLabel}
        className="btn btn-ghost btn-sm btn-square"
        disabled={nextDisabled}
        onClick={() => stepFrom('next')}
        ref={nextRef}
        type="button"
      >
        <Icon className="rtl:-scale-x-100" name="chevronRight" />
      </button>
    </div>
  );
}

/** Moves focus between days. A target in another month is focused once that month has rendered. */
function useDayNavigation(
  calendar: Pick<DerivedCalendarMonth, 'shownMonth' | 'minDate' | 'maxDate'>,
  weekStartsOn: number,
  onMonthChange: (month: string) => void,
) {
  const { shownMonth, minDate, maxDate } = calendar;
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

/** The one day in the tab order: the day that last had focus, else the selected day, else the first enabled day. */
function useTabStop(
  calendar: Pick<DerivedCalendarMonth, 'shown' | 'shownMonth' | 'totalDays'>,
  value: string,
  min?: string,
  max?: string,
) {
  const { shown, shownMonth, totalDays } = calendar;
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

  const calendar = deriveCalendarMonth(month, resolvedWeekStart, min, max);
  const { gridRef, handleKeyDown } = useDayNavigation(calendar, resolvedWeekStart, onMonthChange);
  const { tabStop, setFocusedDay } = useTabStop(calendar, value, min, max);
  const dayFormat = dayLabelFormat(locale);
  const handleStep = (amount: number) => {
    const nextMonth = stepMonthInRange(calendar, amount);
    if (nextMonth !== undefined) {
      onMonthChange(nextMonth);
    }
  };

  const focusGrid = () => {
    gridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
  };

  return (
    <div className="inline-flex flex-col gap-2">
      <MonthHeader
        firstDay={calendar.firstDay}
        headingId={headingId}
        locale={locale}
        nextDisabled={calendar.nextDisabled}
        nextLabel={nextLabel}
        onFocusFallback={focusGrid}
        onStep={handleStep}
        previousDisabled={calendar.previousDisabled}
        previousLabel={previousLabel}
      />
      <table aria-labelledby={headingId} className="border-collapse" ref={gridRef} role="grid">
        <thead>
          <WeekdayRow locale={locale} weekStartsOn={resolvedWeekStart} />
        </thead>
        <tbody>
          {calendar.weeks.map((week, weekIndex) => (
            <tr key={weekIndex}>
              {week.map((dayNumber, dayIndex) => {
                if (dayNumber === undefined) {
                  return <td aria-hidden="true" key={dayIndex} />;
                }
                const date: DateParts = {
                  year: calendar.shown.year,
                  month: calendar.shown.month,
                  day: dayNumber,
                };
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
