import { useRef, useState, type KeyboardEvent } from 'react';
import { TbClock } from 'react-icons/tb';
import { Dropdown } from '../navigation/Dropdown';

const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const GRID_COLUMNS = 6;

interface TimeParts {
  hour: number;
  minute: number;
}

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

function parseTime(value: string): TimeParts | undefined {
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

function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function toTotalMinutes(hour: number, minute: number): number {
  return hour * MINUTES_PER_HOUR + minute;
}

function buildMinuteOptions(step: number): number[] {
  const safeStep = Number.isInteger(step) && step >= 1 && step <= MINUTES_PER_HOUR ? step : 5;
  return Array.from(
    { length: Math.ceil(MINUTES_PER_HOUR / safeStep) },
    (_, index) => index * safeStep,
  );
}

function isWithinRange(hour: number, minute: number, minTotal: number, maxTotal: number): boolean {
  const total = toTotalMinutes(hour, minute);
  return total >= minTotal && total <= maxTotal;
}

function clampMinuteForHour(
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

interface TimeCellOption {
  value: number;
  disabled: boolean;
}

interface TimeGridProps {
  label: string;
  options: TimeCellOption[];
  selectedValue: number | undefined;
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

function TimeGrid({ label, options, selectedValue, onSelect }: TimeGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [focusedValue, setFocusedValue] = useState<number | undefined>(undefined);
  const tabStop = resolveTabStop(options, focusedValue, selectedValue);

  const focusOption = (targetIndex: number) => {
    const targetOption = options[targetIndex];
    if (!targetOption) {
      return;
    }
    const button = gridRef.current?.querySelector<HTMLButtonElement>(
      `[data-time-value="${targetOption.value}"]`,
    );
    button?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let targetIndex = -1;
    switch (event.key) {
      case 'ArrowRight':
        targetIndex = nextEnabledIndex(options, index, 1);
        break;
      case 'ArrowLeft':
        targetIndex = nextEnabledIndex(options, index, -1);
        break;
      case 'ArrowDown':
        targetIndex = nextEnabledIndex(options, index, GRID_COLUMNS);
        break;
      case 'ArrowUp':
        targetIndex = nextEnabledIndex(options, index, -GRID_COLUMNS);
        break;
      case 'Home':
        targetIndex = options.findIndex((option) => !option.disabled);
        break;
      case 'End':
        targetIndex = nextEnabledIndex(options, options.length, -1);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (targetIndex >= 0) {
      focusOption(targetIndex);
    }
  };

  return (
    <fieldset aria-label={label} className="m-0 border-0 p-0">
      <legend className="mb-1.5 text-xs font-medium text-base-content/70">{label}</legend>
      <div className="grid grid-cols-6 gap-1" ref={gridRef}>
        {options.map((option, index) => {
          const selected = option.value === selectedValue;
          const className = selected
            ? 'btn btn-sm btn-square purpose-picker-selected size-9 tabular-nums'
            : 'btn btn-sm btn-square btn-ghost size-9 tabular-nums';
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

function deriveTimeState(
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

/**
 * Time field that opens a 24-hour and minute grid in a native popover. `value`, `min` and `max` use `HH:MM`; `min` defaults to `00:00` and `max` defaults to `23:59`.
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
          <TbClock aria-hidden="true" className="size-4 shrink-0 opacity-60" />
        </span>
      }
      triggerClassName="w-full justify-between"
      triggerId={id}
      triggerLabel={state.parsedValue ? `${label}, ${state.triggerText}` : label}
      triggerSize="sm"
    >
      <div className="flex max-h-[min(70dvh,32rem)] flex-col gap-3 overflow-y-auto p-1">
        <TimeGrid
          label={selectHourLabel}
          onSelect={handleSelectHour}
          options={state.hourChoices}
          selectedValue={state.selectedHour}
        />
        <div aria-hidden="true" className="border-t border-(--hairline)" />
        <TimeGrid
          label={selectMinuteLabel}
          onSelect={handleSelectMinute}
          options={state.minuteChoices}
          selectedValue={state.parsedValue?.minute}
        />
      </div>
    </Dropdown>
  );
}
