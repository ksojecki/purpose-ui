import { useRef } from 'react';
import { Button, type ButtonSize } from '../actions/Button';
import { StyledButton } from '../internal/StyledButton';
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
 *
 * @intent filter group, filter options
 */
export const FilterGroup = ({
  label,
  onChange,
  options,
  resetLabel,
  size,
  value,
}: FilterGroupProps) => {
  const groupRef = useRef<HTMLFieldSetElement>(null);

  // The reset button disappears once the value clears, so move focus to an option first.
  const reset = () => {
    const optionButtons =
      groupRef.current?.querySelectorAll<HTMLButtonElement>('button[aria-pressed]');
    const selectedButton = groupRef.current?.querySelector<HTMLButtonElement>(
      'button[aria-pressed="true"]:not(:disabled)',
    );
    const firstEnabledButton = Array.from(optionButtons ?? []).find((button) => !button.disabled);
    (selectedButton ?? firstEnabledButton)?.focus();
    onChange('');
  };

  return (
    <fieldset aria-label={label} className="flex flex-wrap items-center gap-2" ref={groupRef}>
      {options.map((option) => (
        <StyledButton
          aria-pressed={option.value === value}
          disabled={option.disabled}
          key={option.value}
          onClick={() => onChange(option.value)}
          size={size}
          tone={option.value === value ? 'primary' : 'ghost'}
        >
          {option.label}
        </StyledButton>
      ))}
      {value === '' ? null : (
        <Button onClick={reset} purpose="dismiss" size={size}>
          {resetLabel}
        </Button>
      )}
    </fieldset>
  );
};
