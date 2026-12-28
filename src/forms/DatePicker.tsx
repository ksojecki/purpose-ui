import { useEffect, useState, type DetailedHTMLProps, type HTMLAttributes } from 'react';
import { Icon } from '../internal/Icon';
import { Dropdown } from '../navigation/Dropdown';

type CallyElement<T = object> = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & T;

interface CalendarDateElement extends HTMLElement {
  value: string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'calendar-date': CallyElement<{
        class?: string;
        locale?: string;
        min?: string;
        max?: string;
        onchange?: (event: Event & { target: CalendarDateElement }) => void;
        value?: string;
      }>;
      'calendar-month': CallyElement;
    }
  }
}

function formatDate(value: string, locale: string) {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) {
    return '—';
  }
  return new Date(year, month - 1, day).toLocaleDateString(locale);
}

interface DatePickerProps {
  id: string;
  min?: string;
  max?: string;
  disabled?: boolean;
  /** BCP 47 tag for the trigger text and the calendar. */
  locale: string;
  previousLabel: string;
  nextLabel: string;
  onChange: (value: string) => void;
  value: string;
}

/**
 * Date field that opens a calendar in a dropdown. `value`, `min` and `max` are ISO dates (`YYYY-MM-DD`); the trigger shows `value` formatted for `locale`.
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
  previousLabel,
  nextLabel,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  // cally touches `document` on import, so load it on the client only to keep SSR working.
  useEffect(() => {
    void import('cally');
  }, []);
  // Closing while disabled keeps the calendar from reopening when the control is enabled again.
  const [wasDisabled, setWasDisabled] = useState(disabled);
  if (disabled !== wasDisabled) {
    setWasDisabled(disabled);
    if (disabled) {
      setOpen(false);
    }
  }

  return (
    <Dropdown
      disabled={disabled}
      onOpenChange={setOpen}
      open={open}
      trigger={formatDate(value, locale)}
      triggerClassName="w-full justify-start"
      triggerId={id}
      triggerSize="sm"
    >
      <calendar-date
        class="cally"
        locale={locale}
        ref={(element) => {
          if (min) {
            element?.setAttribute('min', min);
          }
          if (max) {
            element?.setAttribute('max', max);
          }
        }}
        onchange={(event) => {
          onChange(event.target.value);
          setOpen(false);
        }}
        value={value}
      >
        {/* The slotted text names cally's button; the icon itself is hidden from screen readers. */}
        <span className="flex" slot="previous">
          <Icon className="size-4" name="chevronLeft" />
          <span className="sr-only">{previousLabel}</span>
        </span>
        <span className="flex" slot="next">
          <Icon className="size-4" name="chevronRight" />
          <span className="sr-only">{nextLabel}</span>
        </span>
        <calendar-month />
      </calendar-date>
    </Dropdown>
  );
}
