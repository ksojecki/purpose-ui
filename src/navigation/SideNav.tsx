import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation, type To } from 'react-router';
import { Button } from '../actions/Button';
import { IconButton } from '../actions/IconButton';
import { TbMenu2, TbX } from '../icons';
import { NAV_MARKER_BORDER, NAV_TITLE_INK_TEXT } from '../internal/layoutInk';

export interface SideNavProps {
  /** `SideNavSection` elements. */
  children: ReactNode;
  /** Classes for the navigation landmark, such as margins. */
  className?: string;
  /**
   * Accessible name of the drawer's close button.
   *
   * @default 'Close'
   */
  closeLabel?: string;
  /** Accessible name of the navigation landmark and heading of the drawer. */
  label: string;
  /** Text of the button that opens the drawer below the `lg` breakpoint. */
  openLabel: string;
}

export interface SideNavSectionProps {
  /** `SideNavLink` elements. */
  children: ReactNode;
  /** Heading that names the links in the section. */
  title?: ReactNode;
}

export interface SideNavLinkProps {
  /** Text of the link. */
  children: ReactNode;
  /**
   * Match the route only when it is exactly `to`.
   *
   * @default false
   */
  end?: boolean;
  /** Route the link opens, as for a `react-router` `NavLink`. */
  to: To;
}

const LINK_CLASS_NAME =
  '-ml-px block border-l-2 py-1.5 pr-2 pl-3 text-sm leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const ACTIVE_LINK_CLASS_NAME = `${NAV_MARKER_BORDER} rounded-r-field bg-(--color-primary-soft) font-semibold text-[var(--color-primary-ink,var(--color-primary))]`;
/** Tailwind's `lg` breakpoint, from which the sections render inline. */
const INLINE_QUERY = '(min-width: 64rem)';
const IDLE_LINK_CLASS_NAME =
  'border-transparent text-base-content/75 hover:border-base-content/40 hover:text-base-content';

function useDrawer() {
  const dialog = useRef<HTMLDialogElement | null>(null);
  const [open, setOpen] = useState(false);
  const { key } = useLocation();
  const shownKey = useRef(key);
  useEffect(() => {
    if (shownKey.current !== key) {
      shownKey.current = key;
      dialog.current?.close();
    }
  }, [key]);
  useEffect(() => {
    const query = open ? window.matchMedia?.(INLINE_QUERY) : undefined;
    if (query === undefined) {
      return undefined;
    }
    const closeWhenInline = () => {
      if (query.matches) {
        dialog.current?.close();
      }
    };
    query.addEventListener('change', closeWhenInline);
    return () => {
      query.removeEventListener('change', closeWhenInline);
    };
  }, [open]);
  const show = () => {
    const element = dialog.current;
    element?.showModal();
    element?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: 'center' });
    setOpen(true);
  };
  return { dialog, onClosed: () => setOpen(false), open, show };
}

/**
 * Section navigation for docs and settings pages. From the `lg` breakpoint it renders the
 * sections inline for a sidebar; below it, a button opens them in a drawer that closes on
 * Escape, the backdrop, the close button or a navigation. Render it inside a router.
 *
 * @example
 * ```tsx
 * <SideNav label="Documentation" openLabel="Browse docs">
 *   <SideNavSection title="Guides">
 *     <SideNavLink end to="/getting-started/">Get started</SideNavLink>
 *     <SideNavLink end to="/theming/">Theming</SideNavLink>
 *   </SideNavSection>
 * </SideNav>
 * ```
 *
 * @intent side nav, sidebar, app navigation
 */
export function SideNav({
  children,
  className,
  closeLabel = 'Close',
  label,
  openLabel,
}: SideNavProps) {
  const { dialog, onClosed, open, show } = useDrawer();
  const drawerId = useId();
  const headingId = useId();

  return (
    <nav aria-label={label} className={className} data-print="hide">
      <Button
        aria-controls={drawerId}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="lg:hidden"
        onClick={show}
        size="sm"
        tone="default"
        variant="outline"
      >
        <TbMenu2 aria-hidden="true" />
        {openLabel}
      </Button>
      <dialog
        aria-labelledby={headingId}
        className="modal modal-start lg:hidden"
        id={drawerId}
        onClose={onClosed}
        ref={dialog}
      >
        <div className="modal-box flex h-dvh max-h-dvh w-80 max-w-[85vw] flex-col gap-4 p-0">
          <div className="flex items-center justify-between gap-2 border-b border-(--hairline) py-2 pr-2 pl-4">
            <p className="font-semibold" id={headingId}>
              {label}
            </p>
            <form method="dialog">
              <IconButton icon={<TbX />} label={closeLabel} size="sm" type="submit" />
            </form>
          </div>
          <nav aria-labelledby={headingId} className="overflow-y-auto px-4 pb-6">
            {children}
          </nav>
        </div>
        <form aria-hidden="true" className="modal-backdrop" method="dialog">
          <button tabIndex={-1} type="submit">
            {closeLabel}
          </button>
        </form>
      </dialog>
      <div className="hidden lg:block">{children}</div>
    </nav>
  );
}

/**
 * Titled group of links in a `SideNav`; the title names the list for screen readers.
 *
 * @example
 * ```tsx
 * <SideNavSection title="Forms">
 *   <SideNavLink end to="/components/input/">Input</SideNavLink>
 * </SideNavSection>
 * ```
 *
 * @intent side nav section
 */
export function SideNavSection({ children, title }: SideNavSectionProps) {
  const titleId = useId();
  return (
    <div className="mt-6 first:mt-0">
      {title === undefined ? null : (
        <p
          className={`mb-2 pl-3.5 text-xs font-semibold tracking-wide uppercase ${NAV_TITLE_INK_TEXT}`}
          id={titleId}
        >
          {title}
        </p>
      )}
      {/* `!` keeps the list unstyled when it sits inside `Prose`. */}
      <ul
        aria-labelledby={title === undefined ? undefined : titleId}
        className="m-0! flex list-none! flex-col border-l border-(--hairline) p-0!"
        role="list"
      >
        {children}
      </ul>
    </div>
  );
}

/**
 * Router link in a `SideNavSection`. While its route matches it gets `aria-current="page"`
 * and a marker on the section rail (primary, or the theme's `--nav-marker`).
 *
 * @example
 * ```tsx
 * <SideNavLink to="/settings/billing/">Billing</SideNavLink>
 * ```
 *
 * @intent side nav link
 */
export function SideNavLink({ children, end = false, to }: SideNavLinkProps) {
  return (
    <li>
      <NavLink
        className={({ isActive }) =>
          `${LINK_CLASS_NAME} ${isActive ? ACTIVE_LINK_CLASS_NAME : IDLE_LINK_CLASS_NAME}`
        }
        end={end}
        to={to}
      >
        {children}
      </NavLink>
    </li>
  );
}
