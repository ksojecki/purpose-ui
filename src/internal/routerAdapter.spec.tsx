import { act, render, screen } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { BrowserRouter } from 'react-router';
import { Link } from '../navigation/Link';
import { MenuNavLink } from '../navigation/MenuNavLink';
import { ReactRouterProvider } from '../react-router/ReactRouterProvider';
import { useLocationChange, useRouterAdapter, type To } from './routerAdapter';

function LocationProbe({ locationKey, onChange }: { locationKey: string; onChange: () => void }) {
  useLocationChange(locationKey, onChange);

  return null;
}

function navigateTo(url: string) {
  window.history.replaceState(null, '', url);
}

function navLink(to: To, end: boolean) {
  return (
    <ul>
      <MenuNavLink end={end} to={to}>
        Target
      </MenuNavLink>
    </ul>
  );
}

const target = () => screen.getByRole('link', { name: 'Target' });

// Location, target, `end`, whether the link is current.
const MATCHES: [string, string, boolean, boolean][] = [
  ['/settings', '/settings', true, true],
  ['/settings/billing', '/settings', false, true],
  ['/settings/billing', '/settings', true, false],
  ['/settings-old', '/settings', false, false],
  ['/Settings', '/settings', true, true],
  ['/', '/', false, true],
  ['/settings', '/', false, false],
  ['/settings/', '/settings', false, true],
  ['/settings/', '/settings', true, false],
  ['/settings', '/settings/', false, false],
  ['/settings/', '/settings/', true, true],
  ['/settings/billing', '/settings/', false, true],
  ['/settings?tab=1', '/settings#top', true, true],
  ['/a%20b', '/a b', true, true],
];

describe('router adapter without a provider', () => {
  afterEach(() => {
    navigateTo('/');
  });

  it.each([
    ['/invoices?year=2026#total', '/invoices?year=2026#total'],
    [{ pathname: '/invoices', search: '?year=2026', hash: '#total' }, '/invoices?year=2026#total'],
    [{ pathname: '/invoices', search: 'year=2026', hash: 'total' }, '/invoices?year=2026#total'],
    [{ pathname: '/invoices', search: '?', hash: '#' }, '/invoices'],
    [{ search: '?year=2026' }, '?year=2026'],
  ])('writes %j as the href %s', (to, href) => {
    render(<Link to={to}>Target</Link>);

    expect(target()).toHaveAttribute('href', href);
  });

  it.each(MATCHES)('at %s marks %s (end %s) as current: %s', (url, to, end, isCurrent) => {
    navigateTo(url);
    render(navLink(to, end));

    expect(target().getAttribute('aria-current')).toBe(isCurrent ? 'page' : null);
  });

  it.each(MATCHES)(
    'agrees with React Router at %s for %s (end %s): %s',
    (url, to, end, isCurrent) => {
      navigateTo(url);
      render(
        <ReactRouterProvider>
          <BrowserRouter>{navLink(to, end)}</BrowserRouter>
        </ReactRouterProvider>,
      );

      expect(target().getAttribute('aria-current')).toBe(isCurrent ? 'page' : null);
    },
  );

  it.each(['https://example.com/settings', 'http://[', 'mailto:team@example.com'])(
    'never marks %s as current',
    (to) => {
      navigateTo('/settings');
      render(navLink(to, false));

      expect(target()).not.toHaveAttribute('aria-current');
    },
  );

  it.each(['popstate', 'hashchange'])('updates the current link on %s', (eventName) => {
    render(navLink('/settings', true));
    navigateTo('/settings');

    act(() => {
      window.dispatchEvent(new Event(eventName));
    });

    expect(target()).toHaveAttribute('aria-current', 'page');
  });

  it('marks no link on the server and marks it after hydration without a mismatch', async () => {
    navigateTo('/settings');
    const element = navLink('/settings', false);
    const container = document.body.appendChild(document.createElement('div'));
    container.innerHTML = renderToString(element);
    expect(container.querySelector('a')).not.toHaveAttribute('aria-current');
    const onRecoverableError = vi.fn<(error: unknown) => void>();

    const root = await act(async () => hydrateRoot(container, element, { onRecoverableError }));

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(target()).toHaveAttribute('aria-current', 'page');
    act(() => root.unmount());
    container.remove();
  });

  it('reports a location change through the watcher, not on mount', () => {
    navigateTo('/settings');
    const onChange = vi.fn<() => void>();
    function Watch() {
      const { LocationWatcher } = useRouterAdapter();

      return <LocationWatcher onChange={onChange} />;
    }
    render(<Watch />);
    expect(onChange).not.toHaveBeenCalled();

    navigateTo('/invoices');
    act(() => {
      window.dispatchEvent(new Event('popstate'));
    });

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('calls onChange once per key change even when its identity changes each render', () => {
    const onChange = vi.fn<() => void>();
    const { rerender } = render(<LocationProbe locationKey="a" onChange={() => onChange()} />);
    rerender(<LocationProbe locationKey="a" onChange={() => onChange()} />);
    rerender(<LocationProbe locationKey="b" onChange={() => onChange()} />);
    rerender(<LocationProbe locationKey="b" onChange={() => onChange()} />);

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('only stores the key when the previous key was the empty server location', () => {
    const onChange = vi.fn<() => void>();
    const { rerender } = render(<LocationProbe locationKey="" onChange={onChange} />);
    rerender(<LocationProbe locationKey="/settings" onChange={onChange} />);

    expect(onChange).not.toHaveBeenCalled();
  });
});
