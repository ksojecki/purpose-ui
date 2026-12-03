import { Button, type ButtonSize } from '../actions/Button';
import type { SegmentedOption } from './SegmentedControl';

export interface FilterGroupProps {
  /** Accessible name of the group. */
  label: string;
  /** Called with the chosen option value, or with an empty string when the reset control is used. */
  onChange: (value: string) => void;
  /** Options to choose from. Shares its shape with `SegmentedControl`. */
  options: SegmentedOption[];
  /** Accessible name and text of the reset control. */
  resetLabel: string;
  /** Size of the option and reset buttons. */
  size?: ButtonSize;
  /** Selected option value, or an empty string when nothing is selected. */
  value: string;
}

/**
 * Group of filter options where none can be selected. A reset control appears while a value is selected and clears it.
 * Use `SegmentedControl` when one option must always be selected.
 *
 * @example
 * ```tsx
 * <FilterGroup
 *   label="Status"
 *   onChange={setStatus}
 *   options={[
 *     { value: 'open', label: 'Open' },
 *     { value: 'closed', label: 'Closed' },
 *   ]}
 *   resetLabel="Clear status"
 *   value={status}
 * />
 * ```
 */
export const FilterGroup = ({
  label,
  onChange,
  options,
  resetLabel,
  size,
  value,
}: FilterGroupProps) => (
  <fieldset aria-label={label} className="flex flex-wrap items-center gap-2">
    {options.map((option) => (
      <Button
        aria-pressed={option.value === value}
        disabled={option.disabled}
        key={option.value}
        onClick={() => onChange(option.value)}
        size={size}
        tone={option.value === value ? 'primary' : 'ghost'}
      >
        {option.label}
      </Button>
    ))}
    {value === '' ? null : (
      <Button onClick={() => onChange('')} size={size} tone="ghost">
        {resetLabel}
      </Button>
    )}
  </fieldset>
);
