import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation, type To } from 'react-router';
import { IconButton } from '../actions/IconButton';
import { TbMenu2, TbX } from '../icons';
import { StyledButton } from '../internal/StyledButton';
import { HEADING_INK_TEXT, NAV_MARKER_BACKGROUND } from '../internal/layoutInk';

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
  /**
   * Text of the button that opens the drawer below the `lg` breakpoint. Without it no button is
   * rendered, so a page opens the drawer through `open` and `onOpenChange`.
   */
  openLabel?: string;
  /**
   * Whether the drawer is open. Passing it controls the drawer: a button elsewhere on the page can
   * open it, and `onOpenChange` reports every change. Without it the drawer keeps its own state.
   */
  open?: boolean;
  /**
   * Called with the new state when the drawer opens or closes, whether it is controlled or not.
   * Use it to mirror `open` in a parent component.
   */
  onOpenChange?: (open: boolean) => void;
}

export interface SideNavSectionProps {
  /** `SideNavLink` elements. */
  children: ReactNode;
  /** Heading that names the links in the section. */
  title?: ReactNode;
}

export interface SideNavGroupProps {
  /** `SideNavLink` elements. */
  children: ReactNode;
  /** Label that names the links in the group. */
  title: ReactNode;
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
  'relative block rounded-field py-[5px] pr-2 pl-3 text-sm leading-5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary';
const ACTIVE_LINK_CLASS_NAME = `${NAV_MARKER_BACKGROUND} font-medium text-[var(--color-primary-ink,var(--color-primary))] before:absolute before:top-1/2 before:left-0 before:h-3.5 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:content-['']`;
/** Tailwind's `lg` breakpoint, from which the sections render inline. */
const INLINE_QUERY = '(min-width: 64rem)';
const IDLE_LINK_CLASS_NAME = 'text-base-content/75 hover:bg-base-content/5 hover:text-base-content';

function useDrawer(
  controlledOpen: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
) {
  const dialog = useRef<HTMLDialogElement | null>(null);
  const [ownOpen, setOwnOpen] = useState(false);
  const isOpen = controlledOpen ?? ownOpen;
  const { key } = useLocation();
  const shownKey = useRef(key);

  function setOpen(next: boolean) {
    if (controlledOpen === undefined) {
      setOwnOpen(next);
    }
    onOpenChange?.(next);
  }

  useEffect(() => {
    if (shownKey.current !== key) {
      shownKey.current = key;
      dialog.current?.close();
    }
  }, [key]);
  useEffect(() => {
    const element = dialog.current;
    if (element === null) {
      return;
    }
    if (isOpen && !element.open) {
      element.showModal();
      element.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: 'center' });
    } else if (!isOpen && element.open) {
      element.close();
    }
  }, [isOpen]);
  useEffect(() => {
    const query = isOpen ? window.matchMedia?.(INLINE_QUERY) : undefined;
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
  }, [isOpen]);
  return {
    dialog,
    isOpen,
    onClosed: () => setOpen(false),
    show: () => setOpen(true),
  };
}

/**
 * Section navigation for docs and settings pages. From the `lg` breakpoint it renders the
 * sections inline for a sidebar; below it, a button (`openLabel`) opens them in a drawer that
 * closes on Escape, the backdrop, the close button or a navigation. Pass `open` and
 * `onOpenChange` to open the drawer from a button elsewhere, such as a page header. Render it
 * inside a router.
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
  onOpenChange,
  open,
  openLabel,
}: SideNavProps) {
  const { dialog, isOpen, onClosed, show } = useDrawer(open, onOpenChange);
  const drawerId = useId();
  const headingId = useId();

  return (
    <nav aria-label={label} className={className} data-print="hide">
      {openLabel === undefined ? null : (
        <StyledButton
          aria-controls={drawerId}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          className="lg:hidden"
          onClick={show}
          look="outline"
          size="sm"
          tone="default"
        >
          <TbMenu2 aria-hidden="true" />
          {openLabel}
        </StyledButton>
      )}
      <dialog
        aria-labelledby={headingId}
        className="modal modal-start lg:hidden"
        id={drawerId}
        onClose={onClosed}
        ref={dialog}
      >
        <div className="modal-box flex h-dvh max-h-dvh w-80 max-w-[85vw] flex-col gap-4 p-0 rounded-none!">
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
    <div className="mt-7 first:mt-0">
      {title === undefined ? null : (
        <p className={`mb-2 text-[15px] leading-5 font-semibold ${HEADING_INK_TEXT}`} id={titleId}>
          {title}
        </p>
      )}
      {/* `!` keeps the list unstyled when it sits inside `Prose`. */}
      <ul
        aria-labelledby={title === undefined ? undefined : titleId}
        className="m-0! flex list-none! flex-col p-0!"
        role="list"
      >
        {children}
      </ul>
    </div>
  );
}

/**
 * Labelled subgroup of links inside a `SideNavSection`, for sections long enough to need a
 * second level. The label names the nested list for screen readers.
 *
 * @example
 * ```tsx
 * <SideNavSection title="Forms">
 *   <SideNavGroup title="Text entry">
 *     <SideNavLink end to="/components/input/">Input</SideNavLink>
 *   </SideNavGroup>
 * </SideNavSection>
 * ```
 *
 * @intent side nav group, side nav subsection
 */
export function SideNavGroup({ children, title }: SideNavGroupProps) {
  const titleId = useId();
  return (
    <li className="mt-3.5 first:mt-1">
      <p
        className="mb-1 px-3 text-[13px] leading-[18px] font-medium text-base-content/60"
        id={titleId}
      >
        {title}
      </p>
      <ul aria-labelledby={titleId} className="m-0! flex list-none! flex-col p-0!" role="list">
        {children}
      </ul>
    </li>
  );
}

/**
 * Router link in a `SideNavSection` or `SideNavGroup`. While its route matches it gets
 * `aria-current="page"`, a short marker in the left gutter (primary, or the theme's
 * `--nav-marker`) and primary text.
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
