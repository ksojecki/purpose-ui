import { useState } from 'react';
import { TbCalendar } from 'react-icons/tb';
import { Dropdown } from '../navigation/Dropdown';
import { formatIsoMonth, parseIsoDate } from '../internal/isoDate';
import { Calendar } from './Calendar';

function formatDate(value: string, locale: string) {
  const parts = parseIsoDate(value);
  if (!parts) {
    return '—';
  }
  return new Date(parts.year, parts.month - 1, parts.day).toLocaleDateString(locale);
}

function initialMonthFor(value: string, min?: string, max?: string): string {
  const selected = parseIsoDate(value);
  if (selected) {
    return formatIsoMonth(selected.year, selected.month);
  }
  const lower = min ? parseIsoDate(min) : undefined;
  if (lower) {
    return formatIsoMonth(lower.year, lower.month);
  }
  const today = new Date();
  const todayMonth = formatIsoMonth(today.getFullYear(), today.getMonth() + 1);
  const upper = max ? parseIsoDate(max) : undefined;
  if (upper) {
    const upperMonth = formatIsoMonth(upper.year, upper.month);
    if (todayMonth > upperMonth) {
      return upperMonth;
    }
  }
  return todayMonth;
}

export interface DatePickerProps {
  id: string;
  /** Earliest selectable date as `YYYY-MM-DD`. */
  min?: string;
  /** Latest selectable date as `YYYY-MM-DD`. */
  max?: string;
  disabled?: boolean;
  /** BCP 47 tag for the trigger text and the calendar. */
  locale: string;
  /** First day of the week, 0 for Sunday through 6 for Saturday. Defaults to the locale's first day of the week. */
  weekStartsOn?: number;
  previousLabel: string;
  nextLabel: string;
  onChange: (value: string) => void;
  value: string;
}

/**
 * Date field that opens a `Calendar` in a native popover. `value`, `min` and `max` are ISO dates (`YYYY-MM-DD`); the trigger shows `value` formatted for `locale`.
 *
 * @example
 * ```tsx
 * <DatePicker
 *   id="due-date"
 *   locale="en-GB"
 *   nextLabel="Next month"
 *   onChange={setDueDate}
 *   previousLabel="Previous month"
 *   value={dueDate}
 * />
 * ```
 *
 * @intent date, pick a date, calendar input
 */
export function DatePicker({
  id,
  min,
  max,
  onChange,
  value,
  disabled,
  locale,
  weekStartsOn,
  previousLabel,
  nextLabel,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [shownMonth, setShownMonth] = useState(() => initialMonthFor(value, min, max));

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setShownMonth(initialMonthFor(value, min, max));
    }
  };

  return (
    <Dropdown
      disabled={disabled}
      onOpenChange={handleOpenChange}
      open={disabled ? false : open}
      trigger={
        <span className="flex w-full items-center justify-between gap-2">
          <span className="tabular-nums">{formatDate(value, locale)}</span>
          <TbCalendar aria-hidden="true" className="size-4 shrink-0 opacity-60" />
        </span>
      }
      triggerClassName="w-full justify-between"
      triggerId={id}
      triggerSize="sm"
    >
      <Calendar
        locale={locale}
        max={max}
        min={min}
        month={shownMonth}
        nextLabel={nextLabel}
        onMonthChange={setShownMonth}
        onValueChange={(nextValue) => {
          onChange(nextValue);
          setOpen(false);
        }}
        previousLabel={previousLabel}
        value={value}
        weekStartsOn={weekStartsOn}
      />
    </Dropdown>
  );
}
