import { fireEvent, screen, within } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { MemoryRouter } from 'react-router';
import { ReactRouterProvider } from '../react-router/ReactRouterProvider';
import { Navbar, type NavbarProps } from './Navbar';

const items = [
  { label: 'Home', to: '/' },
  { label: 'Categories', to: '/categories' },
];

const groupedItems = [
  { label: 'Home', to: '/' },
  { group: 'Money', label: 'Transactions', to: '/transactions' },
  { group: 'Setup', label: 'Categories', to: '/categories' },
  { group: 'Money', label: 'Reports', to: '/reports' },
];

function getBurgerPanel(container: HTMLElement): HTMLElement {
  const panel = container.querySelector<HTMLElement>('[popover]');
  if (!panel) {
    throw new Error('Burger panel not found');
  }
  return panel;
}

function renderNavbar(props: Partial<NavbarProps> = {}, initialEntry = '/') {
  return render(
    <ReactRouterProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Navbar brandLabel="Budget" brandTo="/" items={items} {...props} />
      </MemoryRouter>
    </ReactRouterProvider>,
  );
}

describe('Navbar', () => {
  it('keeps the default header appearance', () => {
    const { container } = renderNavbar();

    expect(container.querySelector('header')?.className).toBe('navbar paper-navbar px-4 md:px-6');
  });

  it('renders the start controls before the brand link', () => {
    renderNavbar({ start: <button type="button">Browse</button> });

    const focusable = [...document.querySelectorAll<HTMLElement>('a, button')].map(
      (element) => element.textContent,
    );
    expect(focusable.slice(0, 2)).toEqual(['Browse', 'Budget']);
  });

  it('renders no inline navigation landmark without items', () => {
    const { container } = renderNavbar({ items: [], start: <button type="button">Browse</button> });

    expect(container.querySelector('nav')).toBeNull();
    expect(screen.getByRole('button', { name: 'Browse' })).toBeInTheDocument();
  });

  it('renders the brand appearance header', () => {
    const { container } = renderNavbar({ appearance: 'brand' });

    const className = container.querySelector('header')?.className ?? '';
    // A paper navbar in primary: it takes the navbar depth and the current-link rules.
    expect(className).toContain('paper-navbar');
    expect(className).toContain('[--navbar-bg:var(--color-primary)]');
    expect(className).toContain('[--navbar-content:var(--color-primary-content)]');
  });

  it('marks only the item matching the current path as current', () => {
    const { container } = renderNavbar({}, '/categories');
    const inlineNav = container.querySelector('nav') as HTMLElement;

    expect(
      within(inlineNav).getByRole('link', { name: 'Categories' }).getAttribute('aria-current'),
    ).toBe('page');
    expect(
      within(inlineNav).getByRole('link', { name: 'Home' }).getAttribute('aria-current'),
    ).toBeNull();
  });

  it('places the inline links after the brand with a 32px margin and the end controls at the right', () => {
    const { container } = renderNavbar({ end: <button type="button">Language</button> });

    const brand = screen.getByRole('link', { name: 'Budget' });
    const inlineNav = container.querySelector('nav') as HTMLElement;
    const endWrapper = screen.getByRole('button', { name: 'Language' }).parentElement;
    expect(brand.className).toContain('font-medium');
    expect(inlineNav.className).toContain('ml-6');
    expect(inlineNav.className).not.toContain('ml-auto');
    expect(endWrapper?.className).toContain('ml-auto');
  });

  it('tabs through the brand, the inline links and then the end controls', () => {
    const { container } = renderNavbar({ end: <button type="button">Language</button> });

    const focusable = [...container.querySelectorAll<HTMLElement>('a, button')].map(
      (element) => element.textContent,
    );
    expect(focusable).toEqual(['Budget', 'Home', 'Categories', 'Language']);
  });

  it('renders the mobile toggle icon at 20px', () => {
    const { container } = renderNavbar({ menuLabel: 'Open menu' });

    const toggle = screen.getByRole('button', { name: 'Open menu' });
    expect(toggle.querySelector('svg')?.getAttribute('class')).toContain('size-5');
    expect(container.querySelector('.size-6')).toBeNull();
  });

  it('renders the burger menu with the items when menuLabel is set', () => {
    const { container } = renderNavbar({ menuLabel: 'Open menu' });

    expect(screen.getByRole('button', { name: 'Open menu' })).toBeTruthy();
    const menu = within(getBurgerPanel(container));
    expect(menu.getByRole('link', { hidden: true, name: 'Home' })).toBeTruthy();
    expect(menu.getByRole('link', { hidden: true, name: 'Categories' })).toBeTruthy();
  });

  it('omits the burger menu when menuLabel is not set', () => {
    const { container } = renderNavbar();

    expect(screen.queryByRole('button', { name: 'Open menu' })).toBeNull();
    expect(container.querySelector('[popover]')).toBeNull();
  });

  it('renders the end controls outside the nav and outside the burger menu', () => {
    const { container } = renderNavbar({
      end: <button type="button">Language</button>,
      menuLabel: 'Open menu',
    });

    const endButton = screen.getByRole('button', { name: 'Language' });
    expect(container.querySelector('nav')?.contains(endButton)).toBe(false);
    expect(getBurgerPanel(container).contains(endButton)).toBe(false);
  });

  it('closes the burger panel after choosing a menu item', () => {
    const { container } = renderNavbar({ menuLabel: 'Open menu' });
    const panel = getBurgerPanel(container);
    panel.hidePopover = vi.fn<() => void>();

    fireEvent.click(within(panel).getByRole('link', { hidden: true, name: 'Categories' }));

    expect(panel.hidePopover).toHaveBeenCalledTimes(1);
  });

  describe('with grouped items', () => {
    it('keeps ungrouped items in the top bar and renders one megamenu with a panel per group', () => {
      const { container } = renderNavbar({ items: groupedItems, menuLabel: 'Open menu' });
      const inlineNav = container.querySelector('nav') as HTMLElement;

      expect(within(inlineNav).getByRole('link', { name: 'Home' })).toBeTruthy();
      expect(within(inlineNav).queryByRole('link', { name: 'Transactions' })).toBeNull();
      expect(container.querySelectorAll('.megamenu')).toHaveLength(1);
      expect(screen.getByRole('button', { hidden: true, name: 'Money' })).toBeTruthy();
      expect(screen.getByRole('button', { hidden: true, name: 'Setup' })).toBeTruthy();
    });

    it('lists the grouped links in their group panel in first-seen group order', () => {
      renderNavbar({ items: groupedItems, menuLabel: 'Open menu' });

      const money = screen.getByRole('button', { hidden: true, name: 'Money' });
      const moneyPanel = document.getElementById(money.getAttribute('popovertarget') ?? '');
      expect(moneyPanel).not.toBeNull();
      const moneyLinks = within(moneyPanel as HTMLElement).getAllByRole('link', { hidden: true });
      expect(moneyLinks.map((link) => link.textContent)).toEqual(['Transactions', 'Reports']);
    });

    it('offers the ungrouped links to the mobile megamenu list as well', () => {
      const { container } = renderNavbar({ items: groupedItems, menuLabel: 'Open menu' });
      const megaMenu = container.querySelector('.megamenu') as HTMLElement;

      expect(
        within(megaMenu).getByRole('link', { hidden: true, name: 'Home' }).getAttribute('href'),
      ).toBe('/');
    });

    it('marks the grouped link matching the current path as current', () => {
      renderNavbar({ items: groupedItems, menuLabel: 'Open menu' }, '/categories');

      expect(
        screen.getByRole('link', { hidden: true, name: 'Categories' }).getAttribute('aria-current'),
      ).toBe('page');
    });

    it('keeps the end controls outside the megamenu', () => {
      const { container } = renderNavbar({
        end: <button type="button">Account</button>,
        items: groupedItems,
        menuLabel: 'Open menu',
      });

      const account = screen.getByRole('button', { name: 'Account' });
      expect(container.querySelector('.megamenu')?.contains(account)).toBe(false);
    });

    it('renders children inside the megamenu after the group items and keeps the bar free of it', () => {
      const { container } = renderNavbar({
        items: groupedItems,
        children: <button type="button">Language</button>,
        menuLabel: 'Open menu',
      });

      const megaMenu = container.querySelector('.megamenu') as HTMLElement;
      const language = within(megaMenu).getByRole('button', { hidden: true, name: 'Language' });
      const lastGroup = within(megaMenu).getByRole('button', { hidden: true, name: 'Setup' });
      expect(lastGroup.compareDocumentPosition(language) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    it('turns the navbar into a megamenu for children without grouped items', () => {
      const { container } = renderNavbar({ children: <button type="button">Language</button> });

      const megaMenu = container.querySelector('.megamenu') as HTMLElement;
      expect(within(megaMenu).getByRole('button', { hidden: true, name: 'Language' })).toBeTruthy();
    });
  });

  it('renders plain anchors and marks the current item without a router', () => {
    window.history.replaceState(null, '', '/categories');
    const { container } = render(<Navbar brandLabel="Budget" brandTo="/" items={items} />);
    const inlineNav = within(container.querySelector('nav') as HTMLElement);

    expect(screen.getByRole('link', { name: 'Budget' })).toHaveAttribute('href', '/');
    expect(inlineNav.getByRole('link', { name: 'Categories' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    window.history.replaceState(null, '', '/');
  });
});
