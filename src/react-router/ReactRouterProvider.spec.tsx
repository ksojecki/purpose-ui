import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { Breadcrumbs } from '../navigation/Breadcrumbs';
import { Dock } from '../navigation/Dock';
import { Link } from '../navigation/Link';
import { MenuNavLink } from '../navigation/MenuNavLink';
import { SideNavLink } from '../navigation/SideNav';
import { ReactRouterProvider } from './ReactRouterProvider';

const routes = (
  <Routes>
    <Route element={<Link to="/next">Go on</Link>} path="/" />
    <Route element={<h1>Next page</h1>} path="/next" />
  </Routes>
);

const everyLink = (
  <>
    <Link to="/first">First</Link>
    <ul>
      <MenuNavLink to="/current">Menu</MenuNavLink>
      <SideNavLink to="/other">Side</SideNavLink>
    </ul>
    <Dock items={[{ icon: null, label: 'Dock', to: '/current' }]} label="Main" />
    <Breadcrumbs items={[{ label: 'Trail', to: '/trail' }, { label: 'Here' }]} />
  </>
);

function describeLinks(element: ReactNode) {
  const view = render(element);
  const links = screen.getAllByRole('link').map((link) => ({
    current: link.getAttribute('aria-current'),
    href: link.getAttribute('href'),
    name: link.textContent,
    tabIndex: link.tabIndex,
  }));
  view.unmount();

  return links;
}

describe('ReactRouterProvider', () => {
  it('navigates on the client with the provider below the router', () => {
    render(
      <MemoryRouter>
        <ReactRouterProvider>{routes}</ReactRouterProvider>
      </MemoryRouter>,
    );

    const click = fireEvent.click(screen.getByRole('link', { name: 'Go on' }));

    expect(click).toBe(false);
    expect(screen.getByRole('heading', { name: 'Next page' })).toBeInTheDocument();
  });

  it('navigates on the client with the provider above the router', () => {
    render(
      <ReactRouterProvider>
        <MemoryRouter>{routes}</MemoryRouter>
      </ReactRouterProvider>,
    );

    const click = fireEvent.click(screen.getByRole('link', { name: 'Go on' }));

    expect(click).toBe(false);
    expect(screen.getByRole('heading', { name: 'Next page' })).toBeInTheDocument();
  });

  it('resolves to against the basename', () => {
    render(
      <ReactRouterProvider>
        <MemoryRouter basename="/ui" initialEntries={['/ui']}>
          <Link to="/theming">Theming</Link>
        </MemoryRouter>
      </ReactRouterProvider>,
    );

    expect(screen.getByRole('link', { name: 'Theming' })).toHaveAttribute('href', '/ui/theming');
  });

  it('gives the same links, order and current state with and without a router', () => {
    window.history.replaceState(null, '', '/current');

    const plain = describeLinks(everyLink);
    const routed = describeLinks(
      <ReactRouterProvider>
        <MemoryRouter initialEntries={['/current']}>{everyLink}</MemoryRouter>
      </ReactRouterProvider>,
    );
    window.history.replaceState(null, '', '/');

    expect(plain.map((link) => link.name)).toEqual(['First', 'Menu', 'Side', 'Dock', 'Trail']);
    expect(plain.map((link) => link.tabIndex)).toEqual([0, 0, 0, 0, 0]);
    expect(plain).toEqual(routed);
  });
});
