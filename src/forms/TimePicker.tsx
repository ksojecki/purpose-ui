import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '../internal/Icon';
import { Dropdown } from '../navigation/Dropdown';
import {
  clampMinuteForHour,
  deriveTimeState,
  formatTime,
  type TimeCellOption,
} from '../internal/timeOptions';

const PAGE_STEP = 5;

export interface TimePickerProps {
  id: string;
  /** Selected time as `HH:MM`. */
  value: string;
  /**
   * Earliest selectable time as `HH:MM`.
   *
   * @default '00:00'
   */
  min?: string;
  /**
   * Latest selectable time as `HH:MM`.
   *
   * @default '23:59'
   */
  max?: string;
  /**
   * Interval between minute choices, in minutes.
   *
   * @default 5
   */
  minuteStep?: number;
  disabled?: boolean;
  label: string;
  selectHourLabel: string;
  selectMinuteLabel: string;
  /** @deprecated Hours and minutes are now shown together. */
  changeHourLabel?: string;
  onChange: (value: string) => void;
}

interface TimeColumnProps {
  label: string;
  options: TimeCellOption[];
  selectedValue: number | undefined;
  open: boolean;
  onSelect: (value: number) => void;
}

function nextEnabledIndex(options: TimeCellOption[], startIndex: number, step: number): number {
  let candidate = startIndex + step;
  while (candidate >= 0 && candidate < options.length) {
    if (!options[candidate]?.disabled) {
      return candidate;
    }
    candidate += step;
  }
  return -1;
}

function stepEnabledIndex(options: TimeCellOption[], startIndex: number, delta: number): number {
  const target = Math.min(options.length - 1, Math.max(0, startIndex + delta));
  if (!options[target]?.disabled) {
    return target;
  }
  const direction = delta > 0 ? 1 : -1;
  const beyond = nextEnabledIndex(options, target, direction);
  return beyond >= 0 ? beyond : nextEnabledIndex(options, target, -direction);
}

function resolveColumnKeyTarget(
  key: string,
  options: TimeCellOption[],
  index: number,
): number | null {
  switch (key) {
    case 'ArrowDown':
      return nextEnabledIndex(options, index, 1);
    case 'ArrowUp':
      return nextEnabledIndex(options, index, -1);
    case 'PageDown':
      return stepEnabledIndex(options, index, PAGE_STEP);
    case 'PageUp':
      return stepEnabledIndex(options, index, -PAGE_STEP);
    case 'Home':
      return options.findIndex((option) => !option.disabled);
    case 'End':
      return nextEnabledIndex(options, options.length, -1);
    default:
      return null;
  }
}

function resolveTabStop(
  options: TimeCellOption[],
  focusedValue: number | undefined,
  selectedValue: number | undefined,
): number | undefined {
  const isEnabled = (candidate: number | undefined) =>
    candidate !== undefined &&
    options.some((option) => option.value === candidate && !option.disabled);

  if (isEnabled(focusedValue)) {
    return focusedValue;
  }
  if (isEnabled(selectedValue)) {
    return selectedValue;
  }
  return options.find((option) => !option.disabled)?.value;
}

function TimeColumn({ label, options, selectedValue, open, onSelect }: TimeColumnProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [focusedValue, setFocusedValue] = useState<number | undefined>(undefined);
  const tabStop = resolveTabStop(options, focusedValue, selectedValue);

  useEffect(() => {
    if (!open || selectedValue === undefined) {
      return;
    }
    const list = listRef.current;
    const button = list?.querySelector<HTMLButtonElement>(`[data-time-value="${selectedValue}"]`);
    if (!list || !button) {
      return;
    }
    list.scrollTop = Math.max(
      0,
      button.offsetTop - list.clientHeight / 2 + button.offsetHeight / 2,
    );
  }, [open, selectedValue]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const targetIndex = resolveColumnKeyTarget(event.key, options, index);
    if (targetIndex === null) {
      return;
    }
    event.preventDefault();
    const targetOption = options[targetIndex];
    if (!targetOption) {
      return;
    }
    listRef.current
      ?.querySelector<HTMLButtonElement>(`[data-time-value="${targetOption.value}"]`)
      ?.focus();
  };

  return (
    <fieldset aria-label={label} className="m-0 border-0 p-0">
      <legend className="mb-1.5 w-full text-center text-xs font-medium text-base-content/70">
        {label}
      </legend>
      <div
        className="purpose-picker-scroll relative flex max-h-56 flex-col gap-0.5 overflow-y-auto px-0.5 py-2"
        ref={listRef}
      >
        {options.map((option, index) => {
          const selected = option.value === selectedValue;
          const className = selected
            ? 'btn btn-sm w-14 justify-center purpose-picker-selected tabular-nums'
            : 'btn btn-sm w-14 justify-center btn-ghost tabular-nums';
          return (
            <button
              aria-pressed={selected}
              className={className}
              data-time-value={option.value}
              disabled={option.disabled}
              key={option.value}
              onClick={() => onSelect(option.value)}
              onFocus={() => setFocusedValue(option.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              tabIndex={option.value === tabStop ? 0 : -1}
              type="button"
            >
              {String(option.value).padStart(2, '0')}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * Time field that opens side-by-side scrollable hour and minute columns in a native popover. `value`, `min` and `max` use `HH:MM`; `min` defaults to `00:00` and `max` defaults to `23:59`.
 *
 * @example
 * ```tsx
 * <TimePicker
 *   id="start-time"
 *   label="Start time"
 *   onChange={setStartTime}
 *   selectHourLabel="Hour"
 *   selectMinuteLabel="Minute"
 *   value={startTime}
 * />
 * ```
 *
 * @intent time, pick a time, hour selector
 */
export function TimePicker({
  id,
  value,
  min = '00:00',
  max = '23:59',
  minuteStep = 5,
  disabled,
  label,
  selectHourLabel,
  selectMinuteLabel,
  onChange,
}: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [pickedHour, setPickedHour] = useState<number | null>(null);
  const state = deriveTimeState(value, min, max, minuteStep, pickedHour);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setPickedHour(null);
    }
  };

  const handleSelectHour = (hour: number) => {
    setPickedHour(hour);
    const nextMinute = clampMinuteForHour(
      hour,
      state.parsedValue?.minute ?? 0,
      state.minuteOptions,
      state.minTotal,
      state.maxTotal,
    );
    onChange(formatTime(hour, nextMinute));
  };

  const handleSelectMinute = (minute: number) => {
    onChange(formatTime(state.activeHour, minute));
    setPickedHour(null);
    setOpen(false);
  };

  return (
    <Dropdown
      disabled={disabled}
      onOpenChange={handleOpenChange}
      open={disabled ? false : open}
      trigger={
        <span className="flex w-full items-center justify-between gap-2">
          <span className="tabular-nums">{state.triggerText}</span>
          <Icon className="size-4 shrink-0 opacity-60" name="chevronDown" />
        </span>
      }
      triggerClassName="w-full justify-between"
      triggerId={id}
      triggerLabel={state.parsedValue ? `${label}, ${state.triggerText}` : label}
      triggerSize="sm"
    >
      <div className="flex gap-2 p-0.5">
        <TimeColumn
          label={selectHourLabel}
          onSelect={handleSelectHour}
          open={open}
          options={state.hourChoices}
          selectedValue={state.selectedHour}
        />
        <div aria-hidden="true" className="border-l border-(--hairline)" />
        <TimeColumn
          label={selectMinuteLabel}
          onSelect={handleSelectMinute}
          open={open}
          options={state.minuteChoices}
          selectedValue={state.parsedValue?.minute}
        />
      </div>
    </Dropdown>
  );
}
