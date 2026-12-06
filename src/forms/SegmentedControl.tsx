import type { ButtonSize } from '../actions/Button';
import { StyledButton } from '../internal/StyledButton';

export interface SegmentedOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  /** Accessible name of the group. */
  label: string;
  /**
   * Stretch to the container width and share it equally between options.
   *
   * @default false
   */
  fullWidth?: boolean;
  onChange: (value: string) => void;
  options: SegmentedOption[];
  size?: ButtonSize;
  value: string;
}

const TRACK_CLASS_NAME =
  'segmented-track gap-0.5 rounded-field border border-(--control-border) bg-base-200 p-0.5';
// The track's 1px border and 2px padding come out of each option, so the control is as tall as a Button of the same size.
// The same 3px come out of the corner radius, so the option's corners are concentric with the track's.
const OPTION_CLASS_NAME =
  'h-[calc(var(--size)-6px)] rounded-[max(0px,calc(var(--radius-field)-3px))]';

/**
 * Single-selection toggle group: a bordered track with the selected option as a bordered sheet-coloured pill.
 *
 * @example
 * ```tsx
 * <SegmentedControl
 *   label="View"
 *   onChange={setView}
 *   options={[
 *     { value: 'list', label: 'List' },
 *     { value: 'grid', label: 'Grid' },
 *   ]}
 *   value={view}
 * />
 * ```
 *
 * @intent segmented control, view switch, option bar
 */
export const SegmentedControl = ({
  fullWidth = false,
  label,
  onChange,
  options,
  size,
  value,
}: SegmentedControlProps) => (
  <fieldset
    aria-label={label}
    className={fullWidth ? `flex w-full ${TRACK_CLASS_NAME}` : `inline-flex ${TRACK_CLASS_NAME}`}
  >
    {options.map((option) => {
      const selected = option.value === value;

      return (
        <StyledButton
          aria-pressed={selected}
          className={
            fullWidth ? `${OPTION_CLASS_NAME} flex-1 px-1 whitespace-nowrap` : OPTION_CLASS_NAME
          }
          disabled={option.disabled}
          key={option.value}
          onClick={() => onChange(option.value)}
          size={size}
          tone={selected ? 'default' : 'ghost'}
        >
          {option.label}
        </StyledButton>
      );
    })}
  </fieldset>
);
