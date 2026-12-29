import { fireEvent, render, screen } from '@testing-library/react';
import { PurposeUIProvider } from '../../provider';
import { tablerIcons } from '../../tabler-icons';
import { ColorSchemeOptions } from './ColorSchemeOptions';
import { applyColorScheme, readStoredColorScheme, storeColorScheme } from './colorSchemePreference';

const STORAGE_KEY = 'test-scheme';
const labels = { light: 'Jasny', dark: 'Ciemny', system: 'Systemowy' };

function renderOptions() {
  return render(
    <ColorSchemeOptions labels={labels} palette="ocean" storageKey={STORAGE_KEY} title="Motyw" />,
  );
}

function option(name: string) {
  return screen.getByRole('button', { name });
}

describe('ColorSchemeOptions', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    vi.restoreAllMocks();
  });

  it('shows the caller title and labels and marks system by default', () => {
    renderOptions();

    expect(screen.getByText('Motyw')).toBeTruthy();
    expect(option('Systemowy').getAttribute('aria-pressed')).toBe('true');
    expect(option('Jasny').getAttribute('aria-pressed')).toBe('false');
    expect(option('Ciemny').getAttribute('aria-pressed')).toBe('false');
  });

  it('marks the stored choice', () => {
    localStorage.setItem(STORAGE_KEY, 'dark');
    renderOptions();

    expect(option('Ciemny').getAttribute('aria-pressed')).toBe('true');
    expect(option('Systemowy').getAttribute('aria-pressed')).toBe('false');
    expect(document.documentElement.getAttribute('data-theme')).toBe('ocean-dark');
  });

  it('applies and stores dark, then light, and clears both for system', () => {
    renderOptions();

    fireEvent.click(option('Ciemny'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('ocean-dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');

    fireEvent.click(option('Jasny'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('ocean');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light');
    expect(option('Jasny').getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(option('Systemowy'));
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('keeps the choice across a remount', () => {
    const { unmount } = renderOptions();
    fireEvent.click(option('Jasny'));
    unmount();

    renderOptions();
    expect(option('Jasny').getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.getAttribute('data-theme')).toBe('ocean');
  });

  it('still applies the choice when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    renderOptions();

    fireEvent.click(option('Ciemny'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('ocean-dark');
    expect(option('Ciemny').getAttribute('aria-pressed')).toBe('true');
  });

  it('activates an option with the keyboard', () => {
    renderOptions();
    const dark = option('Ciemny');
    dark.focus();

    expect(document.activeElement).toBe(dark);
    expect(dark.tagName).toBe('BUTTON');
    fireEvent.click(dark, { detail: 0 });
    expect(document.documentElement.getAttribute('data-theme')).toBe('ocean-dark');
  });
});

describe('ColorSchemeOptions with provider settings', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('uses the palette and storage key of the provider', () => {
    render(
      <PurposeUIProvider
        colorScheme={{ palette: 'ember', storageKey: STORAGE_KEY }}
        icons={tablerIcons}
      >
        <ColorSchemeOptions labels={labels} title="Motyw" />
      </PurposeUIProvider>,
    );

    fireEvent.click(option('Ciemny'));

    expect(option('Ciemny').getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.getAttribute('data-theme')).toBe('ember-dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
  });

  it('throws without any settings', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => render(<ColorSchemeOptions labels={labels} title="Motyw" />)).toThrow(
      /ColorSchemeOptions.*colorScheme.*PurposeUIProvider/,
    );
  });

  it('takes palette and storageKey only together', () => {
    // @ts-expect-error `storageKey` is missing.
    const onlyPalette = <ColorSchemeOptions labels={labels} palette="ocean" title="Motyw" />;
    // @ts-expect-error `palette` is missing.
    const onlyKey = <ColorSchemeOptions labels={labels} storageKey="key" title="Motyw" />;

    expect([onlyPalette, onlyKey]).toHaveLength(2);
  });
});

describe('colour scheme preference', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('reads an invalid value as system', () => {
    localStorage.setItem(STORAGE_KEY, 'sepia');
    expect(readStoredColorScheme(STORAGE_KEY)).toBe('system');
  });

  it('does not touch other keys', () => {
    localStorage.setItem('purpose-ui-theme', '{"scheme":"dark"}');
    storeColorScheme(STORAGE_KEY, 'light');
    storeColorScheme(STORAGE_KEY, 'system');
    expect(localStorage.getItem('purpose-ui-theme')).toBe('{"scheme":"dark"}');
  });

  it('applies to a given root', () => {
    const root = document.createElement('div');
    applyColorScheme('pastel', 'light', root);
    expect(root.getAttribute('data-theme')).toBe('pastel');
  });
});
