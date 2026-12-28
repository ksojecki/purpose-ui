import { screen, within } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { MemoryRouter, Route, Routes } from 'react-router';
import { ReactRouterProvider } from '../react-router/ReactRouterProvider';
import { PublicLayout, type PublicLayoutProps } from './PublicLayout';

function renderLayout(props: Partial<PublicLayoutProps> = {}) {
  return render(
    <ReactRouterProvider>
      <MemoryRouter initialEntries={['/guides']}>
        <Routes>
          <Route
            element={
              <PublicLayout
                brandLabel="purpose-ui"
                brandTo="/"
                footerLinks={[
                  { label: 'Source', to: 'https://github.com/ksojecki/purpose-ui', external: true },
                ]}
                items={[
                  { label: 'Home', to: '/' },
                  { label: 'Guides', to: '/guides' },
                ]}
                {...props}
              />
            }
          >
            <Route element={<h1>Guides page</h1>} path="guides" />
          </Route>
        </Routes>
      </MemoryRouter>
    </ReactRouterProvider>,
  );
}

describe('PublicLayout', () => {
  it('renders the navbar, the matched route and the footer without i18n', () => {
    renderLayout();

    const banner = screen.getByRole('banner');
    expect(within(banner).getByRole('link', { name: 'purpose-ui' }).getAttribute('href')).toBe('/');
    expect(within(banner).getByRole('link', { name: 'Guides' }).getAttribute('aria-current')).toBe(
      'page',
    );
    expect(
      within(screen.getByRole('main')).getByRole('heading', { name: 'Guides page' }),
    ).toBeTruthy();
    expect(
      within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Source' }),
    ).toBeTruthy();
  });

  it('collapses the items behind a native menu button named by menuLabel', () => {
    const { container } = renderLayout({ menuLabel: 'Open menu' });

    const button = screen.getByRole('button', { name: 'Open menu' });
    const panel = container.querySelector<HTMLElement>('[popover]');
    expect(button.tagName).toBe('BUTTON');
    expect(panel).not.toBeNull();
    expect(button.getAttribute('popovertarget')).toBe(panel?.id);
    expect(
      within(panel as HTMLElement).getByRole('link', { hidden: true, name: 'Guides' }),
    ).toBeTruthy();
  });

  it('puts a skip link first that targets the focusable main region', () => {
    renderLayout();

    const skipLink = screen.getByRole('link', { name: 'Skip to content' });
    const main = screen.getByRole('main');
    expect(skipLink.getAttribute('href')).toBe('#main');
    expect(main.id).toBe('main');
    expect(main.getAttribute('tabindex')).toBe('-1');
    expect(document.body.querySelector('a, button')).toBe(skipLink);
  });

  it('marks the navbar and footer to be left off the printed page', () => {
    renderLayout();

    expect(screen.getByRole('banner').getAttribute('data-print')).toBe('hide');
    expect(screen.getByRole('contentinfo').getAttribute('data-print')).toBe('hide');
  });

  it('hides the footer and lets the page fill the viewport when fullScreen is set', () => {
    const { container } = renderLayout({ fullScreen: true });

    expect(screen.queryByRole('contentinfo')).toBeNull();
    expect(container.firstElementChild?.classList.contains('h-dvh')).toBe(true);
    expect(screen.getByRole('main').classList.contains('flex-1')).toBe(true);
  });

  it('forwards width to the footer container', () => {
    renderLayout({ footerText: 'Budget', width: 'wide' });

    const footerContainer = screen.getByRole('contentinfo').firstElementChild;
    expect(footerContainer?.className).toContain('max-w-6xl');
  });

  it('shows page in the main region without a router', () => {
    render(
      <PublicLayout
        brandLabel="purpose-ui"
        brandTo="/"
        footerLinks={[{ label: 'Privacy', to: '/privacy' }]}
        items={[{ label: 'Guides', to: '/guides' }]}
        page={<h1>Accounts</h1>}
      />,
    );

    expect(
      within(screen.getByRole('main')).getByRole('heading', { name: 'Accounts' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Guides' })).toHaveAttribute('href', '/guides');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });

  it('fills the viewport with page and hides the footer when fullScreen is set', () => {
    render(<PublicLayout brandLabel="purpose-ui" brandTo="/" fullScreen page={<h1>Map</h1>} />);

    expect(screen.getByRole('main')).toHaveClass('flex-1');
    expect(screen.getByRole('main')).toHaveTextContent('Map');
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });

  it('leaves the main region empty without page or a router', () => {
    render(<PublicLayout brandLabel="purpose-ui" brandTo="/" />);

    expect(screen.getByRole('main')).toHaveTextContent('');
  });
});
