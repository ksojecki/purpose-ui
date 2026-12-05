import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Toast, ToastRegion, type ToastPosition } from './Toast';
import { whenExitAnimationEnds } from '../internal/exitAnimation';
import type { StatusPurpose } from '../internal/purpose';

export interface ToastOptions {
  /** @default 'info' */
  purpose?: StatusPurpose;
  /** Milliseconds before the toast hides; `null` keeps it until dismissed. Defaults to the provider's `duration`. */
  duration?: number | null;
}

export interface ToastApi {
  /** Shows a toast and returns its id. */
  show: (message: ReactNode, options?: ToastOptions) => number;
  /** Removes the toast with this id. */
  dismiss: (id: number) => void;
}

export interface ToastProviderProps {
  /** The app. Components inside it can call `useToast`. */
  children: ReactNode;
  /**
   * Milliseconds before a toast hides; `null` keeps toasts until dismissed.
   *
   * @default 5000
   */
  duration?: number | null;
  /**
   * Most toasts shown at once, at least 1; the oldest drop out first.
   *
   * @default 3
   */
  max?: number;
  /**
   * Accessible name of each toast's dismiss button.
   *
   * @default 'Dismiss'
   */
  dismissLabel?: string;
  /** @default 'bottom-end' */
  position?: ToastPosition;
  /** Classes for the toast region. */
  className?: string;
}

interface QueuedToast {
  id: number;
  message: ReactNode;
  purpose: StatusPurpose;
  duration: number | null;
  /** Dismissed and playing its exit animation; removed when it ends. */
  leaving: boolean;
}

const noopToastApi: ToastApi = { dismiss: () => undefined, show: () => -1 };
const ToastContext = createContext<ToastApi>(noopToastApi);

function TimedToast({
  dismissLabel,
  item,
  onDismiss,
  onRemove,
}: {
  dismissLabel: string;
  item: QueuedToast;
  onDismiss: (id: number) => void;
  onRemove: (id: number) => void;
}) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (item.duration === null || item.leaving) {
      return undefined;
    }
    const timer = setTimeout(() => onDismiss(item.id), item.duration);
    return () => clearTimeout(timer);
  }, [item.duration, item.id, item.leaving, onDismiss]);

  // The exit class is in the DOM by now, so its animation is already running.
  useLayoutEffect(() => {
    if (item.leaving) {
      whenExitAnimationEnds(wrapperRef.current, () => onRemove(item.id));
    }
  }, [item.id, item.leaving, onRemove]);

  return (
    <div
      aria-hidden={item.leaving ? true : undefined}
      className={item.leaving ? 'animate-toast-out' : undefined}
      inert={item.leaving}
      ref={wrapperRef}
    >
      <Toast
        dismissLabel={dismissLabel}
        onDismiss={() => onDismiss(item.id)}
        purpose={item.purpose}
      >
        {item.message}
      </Toast>
    </div>
  );
}

/** Drops the oldest shown toasts beyond `limit`. Leaving toasts do not count and finish their exit. */
function keepNewest(toasts: QueuedToast[], limit: number): QueuedToast[] {
  const shown = toasts.filter((item) => !item.leaving);
  if (shown.length <= limit) {
    return toasts;
  }
  const dropped = new Set(shown.slice(0, shown.length - limit).map((item) => item.id));
  return toasts.filter((item) => !dropped.has(item.id));
}

/**
 * Queues toasts for `useToast` and renders them in one `ToastRegion`. Mount it once near the app root.
 * A dismissed or expired toast fades out and the stack closes up before it is removed; under reduced motion it goes at once.
 *
 * @example
 * ```tsx
 * <ToastProvider dismissLabel={t('dismiss')}>
 *   <App />
 * </ToastProvider>
 * ```
 *
 * @intent toast provider, show notifications
 */
export function ToastProvider({
  children,
  duration = 5000,
  max = 3,
  dismissLabel = 'Dismiss',
  position,
  className,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<QueuedToast[]>([]);
  const nextId = useRef(0);
  const visibleLimit = Math.max(1, max);
  // Permanently trim when `max` shrinks so raising `max` later does not resurrect evicted toasts.
  const trimmed = keepNewest(toasts, visibleLimit);
  if (trimmed !== toasts) {
    setToasts(trimmed);
  }

  // A dismissed toast stays mounted for its exit animation, then `remove` drops it.
  const dismiss = useCallback((id: number) => {
    setToasts((current) =>
      current.map((item) => (item.id === id ? { ...item, leaving: true } : item)),
    );
  }, []);

  const remove = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const show = useCallback(
    (message: ReactNode, options: ToastOptions = {}) => {
      nextId.current += 1;
      const item: QueuedToast = {
        duration: options.duration === undefined ? duration : options.duration,
        id: nextId.current,
        message,
        leaving: false,
        purpose: options.purpose ?? 'info',
      };
      setToasts((current) => keepNewest([...current, item], visibleLimit));
      return item.id;
    },
    [duration, visibleLimit],
  );

  const api = useMemo<ToastApi>(() => ({ dismiss, show }), [dismiss, show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastRegion className={className} position={position}>
        {toasts.map((item) => (
          <TimedToast
            dismissLabel={dismissLabel}
            item={item}
            key={item.id}
            onDismiss={dismiss}
            onRemove={remove}
          />
        ))}
      </ToastRegion>
    </ToastContext.Provider>
  );
}

/**
 * Returns `{ show, dismiss }` for the nearest `ToastProvider`. Without a provider both do nothing.
 *
 * @example
 * ```tsx
 * const toast = useToast();
 * <Button onClick={() => toast.show('Saved.', { purpose: 'success' })}>Save</Button>
 * ```
 */
export function useToast(): ToastApi {
  return useContext(ToastContext);
}
