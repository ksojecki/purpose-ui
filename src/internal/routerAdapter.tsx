import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type ComponentType,
  type ReactNode,
  type Ref,
} from 'react';

/** Link target: a URL string or its parts. The same shape as React Router's `To`. */
export type To = string | { pathname?: string; search?: string; hash?: string };

export interface AdapterLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  ref?: Ref<HTMLAnchorElement>;
  to: To;
}

export interface AdapterNavLinkProps {
  children: ReactNode;
  className: (state: { isActive: boolean }) => string;
  end?: boolean;
  to: To;
}

export interface LocationWatcherProps {
  /** Called after the location changes, not on mount. */
  onChange: () => void;
}

export interface RouterAdapter {
  Link: ComponentType<AdapterLinkProps>;
  NavLink: ComponentType<AdapterNavLinkProps>;
  Outlet: ComponentType;
  /** Renders nothing and reports location changes through `onChange`. */
  LocationWatcher: ComponentType<LocationWatcherProps>;
}

function withPrefix(prefix: string, value: string | undefined): string {
  if (value === undefined || value === '' || value === prefix) {
    return '';
  }

  return value.startsWith(prefix) ? value : `${prefix}${value}`;
}

function toHref(to: To): string {
  if (typeof to === 'string') {
    return to;
  }

  return `${to.pathname ?? ''}${withPrefix('?', to.search)}${withPrefix('#', to.hash)}`;
}

// The matching rules of React Router's NavLink, including how it treats a trailing slash.
function isActiveHref(href: string, currentHref: string, end: boolean): boolean {
  // The server has no URL.
  if (currentHref === '') {
    return false;
  }

  let target: URL;

  // Safari 16 has no `URL.canParse`.
  try {
    target = new URL(href, currentHref);
  } catch {
    return false;
  }

  const current = new URL(currentHref);

  if (target.origin !== current.origin) {
    return false;
  }

  const targetPath = target.pathname.toLowerCase();
  const currentPath = current.pathname.toLowerCase();

  if (currentPath === targetPath) {
    return true;
  }

  const hasTrailingSlash = targetPath !== '/' && targetPath.endsWith('/');
  const boundary = hasTrailingSlash ? targetPath.length - 1 : targetPath.length;

  return !end && currentPath.startsWith(targetPath) && currentPath.charAt(boundary) === '/';
}

function subscribeToUrl(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener('hashchange', onChange);

  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('hashchange', onChange);
  };
}

const readUrl = () => window.location.href;
const readServerUrl = () => '';

function useCurrentUrl(): string {
  return useSyncExternalStore(subscribeToUrl, readUrl, readServerUrl);
}

// Calls onChange when the location key changes after mount. An empty previous key is the unknown
// location of a server render, so the first known key after hydration is not a navigation.
export function useLocationChange(locationKey: string, onChange: () => void): void {
  const shownKey = useRef(locationKey);

  useEffect(() => {
    if (shownKey.current === locationKey) {
      return;
    }

    const isHydration = shownKey.current === '';
    shownKey.current = locationKey;

    if (!isHydration) {
      onChange();
    }
  }, [locationKey, onChange]);
}

function CurrentUrlWatcher({ onChange }: LocationWatcherProps) {
  useLocationChange(useCurrentUrl(), onChange);

  return null;
}

function AnchorLink({ children, to, ...props }: AdapterLinkProps) {
  return (
    <a {...props} href={toHref(to)}>
      {children}
    </a>
  );
}

function AnchorNavLink({ children, className, end = false, to }: AdapterNavLinkProps) {
  const href = toHref(to);
  const isActive = isActiveHref(href, useCurrentUrl(), end);

  return (
    <a aria-current={isActive ? 'page' : undefined} className={className({ isActive })} href={href}>
      {children}
    </a>
  );
}

function NoOutlet() {
  return null;
}

const ANCHOR_ADAPTER: RouterAdapter = {
  Link: AnchorLink,
  NavLink: AnchorNavLink,
  Outlet: NoOutlet,
  LocationWatcher: CurrentUrlWatcher,
};

export const RouterAdapterContext = createContext(ANCHOR_ADAPTER);

export function useRouterAdapter(): RouterAdapter {
  return useContext(RouterAdapterContext);
}
