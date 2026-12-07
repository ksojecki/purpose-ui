export interface UseGoBackOptions {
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
 * Returns a function that goes to the previous page from any control. It calls `onBack` when given, goes back
 * in history when there is an entry, and otherwise calls `onNoHistory`. Use `BackLink` when the parent route is known.
 *
 * @example
 * ```tsx
 * const goBack = useGoBack({ onNoHistory: () => navigate('/recipes') });
 * <Button icon purpose="back" onClick={goBack}>Back</Button>
 * ```
 *
 * @intent back, return, previous page
 */
export function useGoBack({ onBack, onNoHistory }: UseGoBackOptions = {}): () => void {
  return function goBack() {
    if (onBack) {
      onBack();
      return;
    }
    if (canGoBack()) {
      window.history.back();
      return;
    }
    onNoHistory?.();
  };
}
