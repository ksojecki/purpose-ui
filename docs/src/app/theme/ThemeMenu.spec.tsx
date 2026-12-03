import { clearStoredTheme, removeTheme, storeTheme } from '@ksojecki/purpose-ui/theming';
import { NavMenu } from '@ksojecki/purpose-ui/navigation';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { LIVE_THEME_KEY, startLive } from './liveTheme';
import { ThemeMenu, useCustomTheme } from './ThemeMenu';
import { CUSTOM_THEME_KEY, STORAGE_KEY } from './themeChoice';

const harmony = { base: '#2f6b7a', scheme: 'analogous' } as const;
const root = document.documentElement;

afterEach(() => {
  clearStoredTheme(CUSTOM_THEME_KEY);
  localStorage.clear();
  removeTheme();
  delete root.dataset.theme;
});

describe('useCustomTheme', () => {
  it('follows a rename from another tab in its own mode without storing that mode', async () => {
    storeTheme(CUSTOM_THEME_KEY, { version: 1, name: 'first', harmony }, 'light');
    const saved = JSON.stringify({ palette: 'custom', scheme: 'light' });
    localStorage.setItem(STORAGE_KEY, saved);
    root.dataset.theme = 'first-dark';
    const { result } = renderHook(() => useCustomTheme());

    act(() => {
      const entry = storeTheme(CUSTOM_THEME_KEY, { version: 1, name: 'second', harmony }, 'light');
      window.dispatchEvent(
        new StorageEvent('storage', { key: CUSTOM_THEME_KEY, newValue: JSON.stringify(entry) }),
      );
    });

    // The menu reads data-theme through a MutationObserver, which reports after a microtask.
    await act(async () => undefined);
    expect(root.dataset.theme).toBe('second-dark');
    expect(result.current.choice).toEqual({ palette: 'custom', scheme: 'dark' });
    expect(localStorage.getItem(STORAGE_KEY)).toBe(saved);
  });
});

function renderMenu() {
  return render(
    <MemoryRouter>
      <NavMenu label="Site">
        <ThemeMenu />
      </NavMenu>
    </MemoryRouter>,
  );
}

describe('ThemeMenu', () => {
  it('ends "Use on this site" when another palette is picked, on any page', () => {
    storeTheme(CUSTOM_THEME_KEY, { version: 1, name: 'mine', harmony }, 'light');
    root.dataset.theme = 'mine';
    startLive({ palette: 'generic', config: null });
    renderMenu();
    fireEvent.click(screen.getByRole('button', { hidden: true, name: 'Budget' }));
    expect(localStorage.getItem(LIVE_THEME_KEY)).toBeNull();
    expect(root.dataset.theme).toBe('budget');
  });

  it('keeps it when Custom itself is picked', () => {
    storeTheme(CUSTOM_THEME_KEY, { version: 1, name: 'mine', harmony }, 'light');
    root.dataset.theme = 'mine';
    startLive({ palette: 'generic', config: null });
    renderMenu();
    fireEvent.click(screen.getByRole('button', { hidden: true, name: 'Custom' }));
    expect(localStorage.getItem(LIVE_THEME_KEY)).not.toBeNull();
  });
});
