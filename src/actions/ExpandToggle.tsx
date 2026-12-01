import type { ButtonHTMLAttributes } from 'react';
import { Button, type ButtonTone, type ButtonVariant } from './Button';
import { IconButton, type IconButtonSize } from './IconButton';
import { TbChevronDown } from '../icons';
import type { ActionPurpose } from '../internal/purpose';
import { joinClassNames } from '../internal/classNames';

export interface ExpandToggleProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-controls' | 'aria-expanded' | 'children' | 'onClick' | 'type'
> {
  /** Whether the content it controls is shown. */
  expanded: boolean;
  /** Called with the new state when the toggle is activated. */
  onExpandedChange: (expanded: boolean) => void;
  /** Names what the toggle shows, such as "Optional filters". Accessible name and tooltip when icon-only. */
  label: string;
  /** Id of the element the toggle shows and hides. */
  controls?: string;
  /**
   * Shows `label` as text before the chevron.
   *
   * @default false
   */
  showLabel?: boolean;
  /** @default false */
  fullWidth?: boolean;
  purpose?: ActionPurpose;
  size?: IconButtonSize;
  tone?: ButtonTone;
  variant?: ButtonVariant;
}

const Chevron = ({ expanded }: { expanded: boolean }) => (
  <TbChevronDown
    aria-hidden="true"
    className={joinClassNames(
      'transition-transform motion-reduce:transition-none',
      expanded ? 'rotate-180' : undefined,
    )}
  />
);

/**
 * Chevron button that shows and hides content elsewhere on the page. For content right below a summary line, use `Disclosure`.
 *
 * @example
 * ```tsx
 * <ExpandToggle
 *   controls="optional-filters"
 *   expanded={open}
 *   label="Optional filters"
 *   onExpandedChange={setOpen}
 * />
 * ```
 */
export function ExpandToggle({
  expanded,
  onExpandedChange,
  label,
  controls,
  showLabel = false,
  fullWidth = false,
  ...props
}: ExpandToggleProps) {
  const toggle = {
    ...props,
    'aria-controls': controls,
    'aria-expanded': expanded,
    onClick: () => onExpandedChange(!expanded),
    type: 'button' as const,
  };
  if (!showLabel) {
    return <IconButton {...toggle} icon={<Chevron expanded={expanded} />} label={label} />;
  }
  return (
    <Button {...toggle} fullWidth={fullWidth}>
      {label}
      <Chevron expanded={expanded} />
    </Button>
  );
}
