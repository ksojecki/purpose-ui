import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Toast, ToastRegion, type ToastPosition } from './Toast';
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
}

const noopToastApi: ToastApi = { dismiss: () => undefined, show: () => -1 };
const ToastContext = createContext<ToastApi>(noopToastApi);

function TimedToast({
  dismissLabel,
  item,
  onDismiss,
}: {
  dismissLabel: string;
  item: QueuedToast;
  onDismiss: (id: number) => void;
}) {
  useEffect(() => {
    if (item.duration === null) {
      return undefined;
    }
    const timer = setTimeout(() => onDismiss(item.id), item.duration);
    return () => clearTimeout(timer);
  }, [item.duration, item.id, onDismiss]);

  return (
    <Toast dismissLabel={dismissLabel} onDismiss={() => onDismiss(item.id)} purpose={item.purpose}>
      {item.message}
    </Toast>
  );
}

/**
 * Queues toasts for `useToast` and renders them in one `ToastRegion`. Mount it once near the app root.
 *
 * @example
 * ```tsx
 * <ToastProvider dismissLabel={t('dismiss')}>
 *   <App />
 * </ToastProvider>
 * ```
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
  const visibleLimitRef = useRef(visibleLimit);
  const visibleToasts = toasts.slice(-visibleLimit);

  useEffect(() => {
    visibleLimitRef.current = visibleLimit;
  }, [visibleLimit]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) =>
      current.slice(-visibleLimitRef.current).filter((item) => item.id !== id),
    );
  }, []);

  const show = useCallback(
    (message: ReactNode, options: ToastOptions = {}) => {
      nextId.current += 1;
      const item: QueuedToast = {
        duration: options.duration === undefined ? duration : options.duration,
        id: nextId.current,
        message,
        purpose: options.purpose ?? 'info',
      };
      setToasts((current) => [...current, item].slice(-visibleLimit));
      return item.id;
    },
    [duration, visibleLimit],
  );

  const api = useMemo<ToastApi>(() => ({ dismiss, show }), [dismiss, show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastRegion className={className} position={position}>
        {visibleToasts.map((item) => (
          <TimedToast dismissLabel={dismissLabel} item={item} key={item.id} onDismiss={dismiss} />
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
