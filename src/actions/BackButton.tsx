import { purposeIcon } from '../internal/purposeIcons';
import { IntentButton, type IntentActionProps } from '../internal/IntentButton';

export interface BackButtonProps extends Omit<IntentActionProps, 'onClick'> {
  /**
   * Accessible name, and the visible text unless `iconOnly`.
   *
   * @default 'Back'
   */
  label?: string;
  /** Replaces going back in history, for example to return to a known route. */
  onBack?: () => void;
  /** Called when there is no history entry to return to, such as a page opened in a new tab. */
  onNoHistory?: () => void;
}

function hasCanGoBack(navigation: unknown): navigation is { canGoBack: boolean } {
  return (
    typeof navigation === 'object' &&
    navigation !== null &&
    'canGoBack' in navigation &&
    typeof navigation.canGoBack === 'boolean'
  );
}

function hasHistoryIndex(state: unknown): state is { idx: number } {
  return typeof state === 'object' && state !== null && 'idx' in state;
}

/** `window.history.length` also counts entries of other sites, so ask the Navigation API, then react-router's index. */
function canGoBack(): boolean {
  const navigation: unknown = Reflect.get(window, 'navigation');
  if (hasCanGoBack(navigation)) {
    return navigation.canGoBack;
  }
  const state: unknown = window.history.state;
  return hasHistoryIndex(state) && state.idx > 0;
}

/**
 * Returns to the previous page. A `back` action with an arrow that mirrors in right-to-left text.
 * It calls `onBack` when given, goes back in history when there is an entry, and otherwise calls `onNoHistory`.
 * Use `BackLink` when the parent route is known.
 *
 * @example
 * ```tsx
 * <BackButton onNoHistory={() => navigate('/recipes')} />
 * ```
 *
 * @intent back, return, previous page
 */
export function BackButton({ label = 'Back', onBack, onNoHistory, ...props }: BackButtonProps) {
  function goBack() {
    if (onBack) {
      onBack();
      return;
    }
    if (canGoBack()) {
      window.history.back();
      return;
    }
    onNoHistory?.();
  }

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
