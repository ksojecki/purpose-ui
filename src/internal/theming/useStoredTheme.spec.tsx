import { act, renderHook } from '@testing-library/react';
import type { ThemeConfigInput } from '../theme-generator/config';
import { removeTheme } from './applyTheme';
import { clearStoredTheme } from './storedTheme';
import { useStoredTheme } from './useStoredTheme';

const config: ThemeConfigInput = {
  version: 1,
  name: 'mine',
  harmony: { base: '#2f6b7a', scheme: 'analogous' },
};
const root = document.documentElement;
let darkListeners: (() => void)[];
let prefersDark: boolean;

beforeEach(() => {
  darkListeners = [];
  prefersDark = false;
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return prefersDark;
    },
    addEventListener: (_: string, listener: () => void) => darkListeners.push(listener),
    removeEventListener: vi.fn<() => void>(),
  }));
});

afterEach(() => {
  act(() => clearStoredTheme('hook'));
  removeTheme();
  root.removeAttribute('data-theme');
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('useStoredTheme', () => {
  it('stores and applies a config and a scheme', () => {
    const { result } = renderHook(() => useStoredTheme({ storageKey: 'hook' }));
    expect(result.current.config).toBeNull();
    act(() => result.current.setConfig(config));
    expect(result.current.config).toEqual(config);
    expect(root.dataset.theme).toBe('mine');
    expect(document.adoptedStyleSheets).toHaveLength(1);
    expect(localStorage.getItem('hook')).toContain('"name":"mine"');
    act(() => result.current.setScheme('dark'));
    expect(root.dataset.theme).toBe('mine-dark');
  });

  it('follows the system scheme as it changes', () => {
    const { result } = renderHook(() => useStoredTheme({ storageKey: 'hook' }));
    act(() => result.current.setConfig(config));
    expect(result.current.scheme).toBe('system');
    expect(root.dataset.theme).toBe('mine');
    prefersDark = true;
    act(() => darkListeners.forEach((listener) => listener()));
    expect(root.dataset.theme).toBe('mine-dark');
  });

  it('leaves data-theme to the app with setDataTheme false', () => {
    root.dataset.theme = 'budget';
    const { result } = renderHook(() =>
      useStoredTheme({ storageKey: 'hook', setDataTheme: false }),
    );
    act(() => result.current.setConfig(config));
    expect(root.dataset.theme).toBe('budget');
    expect(document.adoptedStyleSheets).toHaveLength(1);
  });

  it('applies a change from another tab', () => {
    const { result } = renderHook(() => useStoredTheme({ storageKey: 'hook' }));
    const other = renderHook(() => useStoredTheme({ storageKey: 'scratch' }));
    act(() => other.result.current.setConfig({ ...config, name: 'tab' }));
    const value = localStorage.getItem('scratch');
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'hook', newValue: value }));
    });
    expect(result.current.config?.name).toBe('tab');
    expect(root.dataset.theme).toBe('tab');
    act(() => {
      other.unmount();
      clearStoredTheme('scratch');
    });
  });

  it('clears the entry, the CSS and its data-theme', () => {
    const { result } = renderHook(() => useStoredTheme({ storageKey: 'hook' }));
    act(() => result.current.setConfig(config));
    act(() => result.current.clear());
    expect(result.current.config).toBeNull();
    expect(localStorage.getItem('hook')).toBeNull();
    expect(document.adoptedStyleSheets).toHaveLength(0);
    expect(root.hasAttribute('data-theme')).toBe(false);
  });
});
