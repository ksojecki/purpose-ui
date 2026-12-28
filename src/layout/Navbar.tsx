import type { ReactNode } from 'react';
import { TbMenu2 } from 'react-icons/tb';
import { useRouterAdapter } from '../internal/routerAdapter';
import { Dropdown } from '../navigation/Dropdown';
import { Menu, MenuButton, MenuItem } from '../navigation/Menu';
import { MenuNavLink } from '../navigation/MenuNavLink';
import { NavMenu, NavMenuColumn, NavMenuItem } from '../navigation/NavMenu';
import { PageContainer, type PageContainerWidth } from './PageContainer';

export type NavbarAppearance = 'default' | 'brand';

export interface NavbarItem {
  /** Items with the same `group` share one megamenu item; ungrouped items stay in the top bar. */
  group?: string;
  label: string;
  /** Runs on click when the item has no `to`, for actions such as logging out; `to` takes precedence. */
  onClick?: () => void;
  to?: string;
}

export interface NavbarProps {
  /** @default 'default' */
  appearance?: NavbarAppearance;
  brandLabel: string;
  brandLogo?: ReactNode;
  brandTo: string;
  /** Controls rendered at the left edge, before the brand, such as a button that opens a sidebar. */
  start?: ReactNode;
  /** Extra megamenu items, such as `variant="nav"` account or language controls, appended after the links. Any child turns the navbar into a megamenu. */
  children?: ReactNode;
  /** Controls rendered at the right of the bar, outside the megamenu and always visible. */
  end?: ReactNode;
  /** @default [] */
  items?: NavbarItem[];
  /**
   * Accessible name of the mobile toggle. Without it, the items stay inline and no toggle is rendered.
   * Grouped items need it; a missing value falls back to `Menu`.
   */
  menuLabel?: string;
  /** @default 'standard' */
  width?: PageContainerWidth;
}

// The brand bar is a paper navbar in primary: it takes the navbar depth and current-link rules, and
// keeps its darker edge and, outside Tactile, its own top highlight.
const BRAND_HEADER_CLASS =
  'navbar paper-navbar px-4 md:px-6 [--navbar-bg:var(--color-primary)] [--navbar-content:var(--color-primary-content)] [--navbar-border:color-mix(in_oklch,var(--color-primary),black_14%)] shadow-[inset_0_1px_0_color-mix(in_oklch,var(--color-primary),white_18%)]';

/** Top bar with the brand link, navigation items and end controls; grouped items or children turn it into a megamenu.
 *
 * @intent navbar, top navigation, app bar
 */
export function Navbar({
  appearance = 'default',
  brandLabel,
  brandLogo,
  brandTo,
  end,
  items = [],
  children,
  menuLabel,
  start,
  width = 'standard',
}: NavbarProps) {
  const { Link } = useRouterAdapter();
  const ungrouped = items.filter((item) => item.group === undefined);
  const groups = groupItems(items);
  const mega = groups.size > 0 || children !== undefined;

  return (
    <header className={headerClassName(appearance)} data-print="hide">
      <PageContainer className="flex items-center gap-2" width={width}>
        {start}
        <Link aria-label={brandLabel} className={brandLinkClassName(appearance)} to={brandTo}>
          {brandLogo ?? brandLabel}
        </Link>
        {mega ? (
          <GroupedNav
            appearance={appearance}
            groups={groups}
            menuLabel={menuLabel}
            ungrouped={ungrouped}
          >
            {children}
          </GroupedNav>
        ) : (
          <InlineNav appearance={appearance} items={ungrouped} menuLabel={menuLabel} />
        )}
        <div className="ml-auto flex items-center gap-1">
          {!mega && menuLabel !== undefined ? (
            <NavbarBurger appearance={appearance} label={menuLabel}>
              {renderLinks(ungrouped)}
            </NavbarBurger>
          ) : null}
          {end}
        </div>
      </PageContainer>
    </header>
  );
}

interface InlineNavProps {
  appearance: NavbarAppearance;
  items: NavbarItem[];
  menuLabel?: string;
}

// Without items there is no landmark to render, so the bar keeps no empty `nav`.
function InlineNav({ appearance, items, menuLabel }: InlineNavProps) {
  if (items.length === 0) {
    return null;
  }
  return (
    <nav className={menuLabel === undefined ? 'ml-6' : 'ml-6 hidden md:block'}>
      <Menu className={inlineMenuClassName(appearance)} horizontal>
        {renderLinks(items)}
      </Menu>
    </nav>
  );
}

function renderLinks(items: NavbarItem[]) {
  return items.map((item) =>
    item.to === undefined ? (
      <MenuItem key={item.label}>
        <MenuButton onClick={item.onClick}>{item.label}</MenuButton>
      </MenuItem>
    ) : (
      <MenuNavLink key={item.to} to={item.to}>
        {item.label}
      </MenuNavLink>
    ),
  );
}

// Groups keep the order in which their first item appears.
function groupItems(items: NavbarItem[]): Map<string, NavbarItem[]> {
  const groups = new Map<string, NavbarItem[]>();
  for (const item of items) {
    if (item.group !== undefined) {
      groups.set(item.group, [...(groups.get(item.group) ?? []), item]);
    }
  }
  return groups;
}

interface GroupedNavProps {
  appearance: NavbarAppearance;
  groups: Map<string, NavbarItem[]>;
  children?: ReactNode;
  menuLabel?: string;
  ungrouped: NavbarItem[];
}

// daisyUI allows one megamenu per bar. Its mobile popover also lists the ungrouped links, which the top bar hides below `md`.
function GroupedNav({ appearance, children, groups, menuLabel, ungrouped }: GroupedNavProps) {
  return (
    <nav className="ml-6 flex items-center gap-1">
      <div className="hidden md:block">
        <Menu className={inlineMenuClassName(appearance, 'px-0')} horizontal>
          {renderLinks(ungrouped)}
        </Menu>
      </div>
      <NavMenu
        className={appearance === 'brand' ? 'text-primary-content' : undefined}
        label={menuLabel ?? 'Menu'}
      >
        <Menu className="w-full text-base-content md:hidden">{renderLinks(ungrouped)}</Menu>
        {[...groups].map(([name, members]) => (
          <NavMenuItem key={name} label={name}>
            <NavMenuColumn>{renderLinks(members)}</NavMenuColumn>
          </NavMenuItem>
        ))}
        {children}
      </NavMenu>
    </nav>
  );
}

interface NavbarBurgerProps {
  appearance: NavbarAppearance;
  children: ReactNode;
  label: string;
}

// Dropdown closes itself after a choice (`closeOnSelect`), so no focus workaround is needed.
function NavbarBurger({ appearance, children, label }: NavbarBurgerProps) {
  return (
    <div className="md:hidden">
      <Dropdown
        align="end"
        closeOnSelect
        contentClassName="w-52"
        trigger={<TbMenu2 aria-hidden="true" className="size-5" />}
        triggerClassName={appearance === 'brand' ? 'text-primary-content' : undefined}
        triggerLabel={label}
        triggerSquare
        triggerPurpose="dismiss"
      >
        <Menu>{children}</Menu>
      </Dropdown>
    </div>
  );
}

function inlineMenuClassName(appearance: NavbarAppearance, padding = 'px-1'): string {
  const color = appearance === 'brand' ? 'text-primary-content' : '';
  return `items-center ${padding} ${color}`;
}

function headerClassName(appearance: NavbarAppearance): string {
  return appearance === 'brand' ? BRAND_HEADER_CLASS : 'navbar paper-navbar px-4 md:px-6';
}

function brandLinkClassName(appearance: NavbarAppearance): string {
  return appearance === 'brand'
    ? 'inline-flex items-center text-lg font-medium text-primary-content'
    : 'inline-flex items-center text-lg font-medium';
}
