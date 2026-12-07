import { purposeIcon } from '../internal/purposeIcons';
import { IntentButton, type IntentActionProps } from '../internal/IntentButton';
import { useGoBack, type UseGoBackOptions } from './useGoBack';

export interface BackButtonProps extends Omit<IntentActionProps, 'onClick'>, UseGoBackOptions {
  /**
   * Accessible name, and the visible text unless `iconOnly`.
   *
   * @default 'Back'
   */
  label?: string;
}

/**
 * Returns to the previous page. A `back` action with an arrow that mirrors in right-to-left text.
 * It calls `onBack` when given, goes back in history when there is an entry, and otherwise calls `onNoHistory`.
 * Use `BackLink` when the parent route is known.
 *
 * @deprecated Use `useGoBack` with a `Button`: `<Button icon onClick={goBack} purpose="back">Back</Button>`.
 * This component is removed in the next breaking release.
 *
 * @example
 * ```tsx
 * <BackButton onNoHistory={() => navigate('/recipes')} />
 * ```
 *
 * @intent back, return, previous page
 */
export function BackButton({ label = 'Back', onBack, onNoHistory, ...props }: BackButtonProps) {
  const goBack = useGoBack({ onBack, onNoHistory });

  return (
    <IntentButton
      {...props}
      icon={purposeIcon('back')}
      label={label}
      onClick={goBack}
      purpose="back"
    />
  );
}
