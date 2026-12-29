import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { SearchInput } from '../forms/SearchInput';
import { IconProvider, type IconComponent } from '../icons';
import { Link } from '../navigation/Link';
import { ReactRouterProvider, reactRouter } from '../react-router';
import { tablerIcons } from '../tabler-icons';
import { PurposeUIProvider, useColorScheme } from '.';

const STORAGE_KEY = 'provider-scheme';
const ocean = { palette: 'ocean', storageKey: STORAGE_KEY };
const root = document.documentElement;

const OwnSearch: IconComponent = (props) => <svg {...props} data-testid="own-search" />;
const OtherSearch: IconComponent = (props) => <svg {...props} data-testid="other-search" />;
const ownIcons = { ...tablerIcons, search: OwnSearch };
const otherIcons = { ...tablerIcons, search: OtherSearch };

const search = <SearchInput label="Find" onSearch={vi.fn<(text: string) => void>()} />;

const routes = (
  <MemoryRouter>
    <Routes>
      <Route element={<Link to="/next">Go on</Link>} path="/" />
      <Route element={<h1>Next page</h1>} path="/next" />
    </Routes>
  </MemoryRouter>
);

function SchemeControl({ name }: { name: string }) {
  const { scheme, setScheme } = useColorScheme();

  return (
    <button onClick={() => setScheme('dark')} type="button">
      {`${name}: ${scheme}`}
    </button>
  );
}

function withOcean(children: ReactNode) {
  return (
    <PurposeUIProvider colorScheme={ocean} icons={tablerIcons}>
      {children}
    </PurposeUIProvider>
  );
}

// fireEvent returns false when the router prevents the page load.
function followLink() {
  return fireEvent.click(screen.getByRole('link', { name: 'Go on' }));
}

function changeInAnotherTab(value: string | null) {
  if (value === null) {
    localStorage.clear();
  } else {
    localStorage.setItem(STORAGE_KEY, value);
  }
  const key = value === null ? null : STORAGE_KEY;
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key, newValue: value }));
  });
}

function allowSearchElementWarning() {
  // jsdom warns about <search>.
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
}

afterEach(() => {
  localStorage.clear();
  root.removeAttribute('data-theme');
});

describe('PurposeUIProvider icons and router', () => {
  it('draws icons from the given set', () => {
    allowSearchElementWarning();
    render(<PurposeUIProvider icons={ownIcons}>{search}</PurposeUIProvider>);

    expect(screen.getByTestId('own-search')).toBeInTheDocument();
  });

  it('requires icons', () => {
    // @ts-expect-error `icons` is missing.
    const withoutIcons = <PurposeUIProvider>App</PurposeUIProvider>;

    expect(withoutIcons).toBeTruthy();
  });

  it('navigates on the client with reactRouter', () => {
    render(
      <PurposeUIProvider icons={tablerIcons} router={reactRouter}>
        {routes}
      </PurposeUIProvider>,
    );

    expect(followLink()).toBe(false);
    expect(screen.getByRole('heading', { name: 'Next page' })).toBeInTheDocument();
  });

  it('renders plain anchors without a router', () => {
    render(
      <PurposeUIProvider icons={tablerIcons}>
        <Link to="/next">Go on</Link>
      </PurposeUIProvider>,
    );

    expect(screen.getByRole('link', { name: 'Go on' })).toHaveAttribute('href', '/next');
  });

  it('keeps a router set above it', () => {
    render(
      <ReactRouterProvider>
        <PurposeUIProvider icons={tablerIcons}>{routes}</PurposeUIProvider>
      </ReactRouterProvider>,
    );

    expect(followLink()).toBe(false);
    expect(screen.getByRole('heading', { name: 'Next page' })).toBeInTheDocument();
  });

  it('lets IconProvider change the icons of a part and keeps its router', () => {
    allowSearchElementWarning();
    render(
      <PurposeUIProvider icons={ownIcons} router={reactRouter}>
        <IconProvider icons={otherIcons}>
          {search}
          {routes}
        </IconProvider>
      </PurposeUIProvider>,
    );

    expect(screen.getByTestId('other-search')).toBeInTheDocument();
    expect(screen.queryByTestId('own-search')).toBeNull();
    expect(followLink()).toBe(false);
    expect(screen.getByRole('heading', { name: 'Next page' })).toBeInTheDocument();
  });

  it('lets ReactRouterProvider connect a part and keeps its icons', () => {
    allowSearchElementWarning();
    render(
      <PurposeUIProvider icons={ownIcons}>
        <ReactRouterProvider>
          {search}
          {routes}
        </ReactRouterProvider>
      </PurposeUIProvider>,
    );

    expect(screen.getByTestId('own-search')).toBeInTheDocument();
    expect(followLink()).toBe(false);
    expect(screen.getByRole('heading', { name: 'Next page' })).toBeInTheDocument();
  });
});

describe('PurposeUIProvider colour scheme', () => {
  it('leaves data-theme and storage alone without colorScheme', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem');
    root.setAttribute('data-theme', 'mine');
    render(<PurposeUIProvider icons={tablerIcons}>App</PurposeUIProvider>);

    expect(root).toHaveAttribute('data-theme', 'mine');
    expect(getItem).not.toHaveBeenCalled();
  });

  it.each([
    ['light', 'ocean'],
    ['dark', 'ocean-dark'],
    ['sepia', null],
    [null, null],
  ])('applies the stored choice %s as %s', (choice, theme) => {
    root.setAttribute('data-theme', 'generic');
    if (choice !== null) {
      localStorage.setItem(STORAGE_KEY, choice);
    }
    render(withOcean('App'));

    expect(root.getAttribute('data-theme')).toBe(theme);
  });

  it('follows a new palette', () => {
    localStorage.setItem(STORAGE_KEY, 'dark');
    const { rerender } = render(withOcean('App'));
    rerender(
      <PurposeUIProvider colorScheme={{ ...ocean, palette: 'ember' }} icons={tablerIcons}>
        App
      </PurposeUIProvider>,
    );

    expect(root).toHaveAttribute('data-theme', 'ember-dark');
  });

  it('gives every control the same value, also under a nested provider', () => {
    render(
      withOcean(
        <>
          <SchemeControl name="First" />
          <PurposeUIProvider icons={ownIcons}>
            <SchemeControl name="Second" />
          </PurposeUIProvider>
        </>,
      ),
    );

    fireEvent.click(screen.getByRole('button', { name: 'First: system' }));

    expect(screen.getByRole('button', { name: 'First: dark' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Second: dark' })).toBeInTheDocument();
    expect(root).toHaveAttribute('data-theme', 'ocean-dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
  });

  it('follows a choice, and cleared storage, from another tab', () => {
    render(withOcean(<SchemeControl name="Theme" />));

    changeInAnotherTab('dark');
    expect(screen.getByRole('button', { name: 'Theme: dark' })).toBeInTheDocument();
    expect(root).toHaveAttribute('data-theme', 'ocean-dark');

    changeInAnotherTab(null);
    expect(screen.getByRole('button', { name: 'Theme: system' })).toBeInTheDocument();
    expect(root).not.toHaveAttribute('data-theme');
  });

  it.each(['getItem', 'setItem'] as const)('applies a choice when %s throws', (method) => {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error('blocked');
    });
    const colorScheme = { palette: 'ocean', storageKey: `blocked-${method}` };
    render(
      <PurposeUIProvider colorScheme={colorScheme} icons={tablerIcons}>
        <SchemeControl name="Theme" />
      </PurposeUIProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Theme: system' }));

    expect(screen.getByRole('button', { name: 'Theme: dark' })).toBeInTheDocument();
    expect(root).toHaveAttribute('data-theme', 'ocean-dark');
  });

  it('throws from the hook without settings', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() =>
      render(
        <PurposeUIProvider icons={tablerIcons}>
          <SchemeControl name="Theme" />
        </PurposeUIProvider>,
      ),
    ).toThrow(/colorScheme.*PurposeUIProvider/);
  });

  // The console guard in test-setup.ts fails the test on a hydration mismatch.
  it('hydrates without changing the theme set before it', async () => {
    const app = withOcean(<SchemeControl name="Theme" />);
    localStorage.setItem(STORAGE_KEY, 'dark');
    root.setAttribute('data-theme', 'ocean-dark');
    const container = document.createElement('div');
    container.innerHTML = renderToString(app);
    document.body.append(container);
    const onThemeWrite = vi.fn<() => void>();
    const observer = new MutationObserver(onThemeWrite);
    observer.observe(root, { attributeFilter: ['data-theme'] });

    const hydrated = await act(async () => hydrateRoot(container, app));

    expect(screen.getByRole('button', { name: 'Theme: dark' })).toBeInTheDocument();
    expect(root).toHaveAttribute('data-theme', 'ocean-dark');
    expect(onThemeWrite).not.toHaveBeenCalled();

    observer.disconnect();
    act(() => hydrated.unmount());
    container.remove();
  });
});
