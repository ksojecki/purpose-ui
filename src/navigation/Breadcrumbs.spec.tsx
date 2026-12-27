import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ReactRouterProvider } from '../react-router/ReactRouterProvider';
import { Breadcrumbs, type BreadcrumbsProps } from './Breadcrumbs';

const renderTrail = (props: BreadcrumbsProps) =>
  render(
    <ReactRouterProvider>
      <MemoryRouter>
        <Breadcrumbs {...props} />
      </MemoryRouter>
    </ReactRouterProvider>,
  );

describe('Breadcrumbs', () => {
  it('links every item but the last, which is the current page', () => {
    renderTrail({
      items: [
        { label: 'Home', to: '/' },
        { label: 'Categories', to: '/categories' },
        { label: 'Food', to: '/categories/food' },
      ],
    });

    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(nav).getAllByRole('listitem')).toHaveLength(3);
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(within(nav).getByRole('link', { name: 'Categories' })).toHaveAttribute(
      'href',
      '/categories',
    );
    expect(within(nav).queryByRole('link', { name: 'Food' })).not.toBeInTheDocument();
    expect(within(nav).getByText('Food')).toHaveAttribute('aria-current', 'page');
  });

  it('renders items without a target as text', () => {
    renderTrail({ items: [{ label: 'Settings' }, { label: 'Profile' }] });

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('Settings')).not.toHaveAttribute('aria-current');
  });

  it('names the landmark with label', () => {
    renderTrail({ items: [{ label: 'Start', to: '/' }, { label: 'Konto' }], label: 'Ścieżka' });

    expect(screen.getByRole('navigation', { name: 'Ścieżka' })).toBeInTheDocument();
    // daisyUI hides the markers, and Safari then drops the implicit list role.
    expect(screen.getByRole('list')).toHaveAttribute('role', 'list');
  });

  it('puts only the links in the tab order', () => {
    renderTrail({
      items: [
        { label: 'Home', to: '/' },
        { label: 'Categories', to: '/categories' },
        { label: 'Food' },
      ],
    });

    const focusable = Array.from(
      screen.getByRole('navigation').querySelectorAll<HTMLElement>('a[href], [tabindex]'),
    );
    expect(focusable.map((element) => element.textContent)).toEqual(['Home', 'Categories']);
    act(() => focusable[1].focus());
    expect(screen.getByRole('link', { name: 'Categories' })).toHaveFocus();
  });

  it('renders plain anchors without a router', () => {
    render(<Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Food' }]} />);

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByText('Food')).toHaveAttribute('aria-current', 'page');
  });
});
