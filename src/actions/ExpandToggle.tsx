import type { ButtonHTMLAttributes } from 'react';
import { Button, type ButtonEmphasis, type ButtonTone, type ButtonVariant } from './Button';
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
  /**
   * Stretches the button to the width of its container. Applies with `showLabel`; the icon-only button stays square.
   *
   * @default false
   */
  fullWidth?: boolean;
  /** Semantic action meaning, as on `Button`. Without `purpose` or `tone`, the icon-only toggle is a ghost button. */
  purpose?: ActionPurpose;
  /** How loud the toggle is, in the colour of its purpose. */
  emphasis?: ButtonEmphasis;
  /** Button size. */
  size?: IconButtonSize;
  /**
   * Explicit override of the purpose tone.
   *
   * @deprecated Pick a `purpose` instead. A later release removes `tone`.
   */
  tone?: ButtonTone;
  /**
   * Explicit override of the purpose variant.
   *
   * @deprecated Use `emphasis` instead. A later release removes `variant`.
   */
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
 *
 * @intent expand, collapse, show more, show less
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
