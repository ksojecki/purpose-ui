import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { clearStoredTheme, storeTheme } from '@ksojecki/purpose-ui/theming';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { render } from '../../renderWithIcons';
import { MemoryRouter } from 'react-router';
import { applyThemeChoice, CUSTOM_THEME_KEY } from '../theme/themeChoice';
import { GeneratorToolbar } from './GeneratorToolbar';
import { generated, STARTER_CONFIG } from './generatorConfig';
import { LIVE_THEME_KEY, startLive } from '../theme/liveTheme';

function toolbar(config: ThemeConfigInput, valid = true) {
  const { theme, css } = generated(config);
  return (
    <MemoryRouter>
      <GeneratorToolbar
        config={config}
        css={valid ? css : undefined}
        nameError={undefined}
        onChange={() => undefined}
        report={theme?.report}
      />
    </MemoryRouter>
  );
}

const useOnSite = () => screen.getByRole('checkbox', { name: 'Use on this site' });
const siteTheme = () => document.documentElement.dataset.theme;

describe('GeneratorToolbar', () => {
  beforeEach(() => {
    document.documentElement.dataset.theme = 'generic';
  });

  afterEach(() => {
    clearStoredTheme(CUSTOM_THEME_KEY);
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('applies the theme to the site from the toolbar, without opening Export', () => {
    render(toolbar(STARTER_CONFIG));
    fireEvent.click(useOnSite());
    expect(siteTheme()).toBe(STARTER_CONFIG.name);
    expect(useOnSite()).toBeChecked();
  });

  it('keeps the site in step with later changes while checked', async () => {
    const { rerender } = render(toolbar(STARTER_CONFIG));
    fireEvent.click(useOnSite());
    rerender(toolbar({ ...STARTER_CONFIG, name: 'renamed' }));
    await waitFor(() => expect(siteTheme()).toBe('renamed'));
    expect(localStorage.getItem(CUSTOM_THEME_KEY)).toContain('renamed');
  });

  it('switches the site back to its earlier palette when unchecked', () => {
    applyThemeChoice({ palette: 'ocean', scheme: 'light' });
    render(toolbar(STARTER_CONFIG));
    fireEvent.click(useOnSite());
    fireEvent.click(useOnSite());
    expect(siteTheme()).toBe('ocean');
    expect(useOnSite()).not.toBeChecked();
    expect(localStorage.getItem(CUSTOM_THEME_KEY)).toBeNull();
  });

  it('restores the custom theme saved before when unchecked', async () => {
    const earlier = { ...STARTER_CONFIG, name: 'earlier' };
    storeTheme(CUSTOM_THEME_KEY, earlier, 'light');
    applyThemeChoice({ palette: 'custom', scheme: 'light' }, 'earlier');
    const { rerender } = render(toolbar(STARTER_CONFIG));
    fireEvent.click(useOnSite());
    rerender(toolbar({ ...STARTER_CONFIG, name: 'edited' }));
    await waitFor(() => expect(siteTheme()).toBe('edited'));
    fireEvent.click(useOnSite());
    expect(siteTheme()).toBe('earlier');
    expect(localStorage.getItem(CUSTOM_THEME_KEY)).toContain('earlier');
  });

  it('shows the box checked again after leaving and coming back', () => {
    const first = render(toolbar(STARTER_CONFIG));
    fireEvent.click(useOnSite());
    first.unmount();
    render(toolbar(STARTER_CONFIG));
    expect(useOnSite()).toBeChecked();
  });

  it('stops following edits once the custom theme is removed', async () => {
    const { rerender } = render(toolbar(STARTER_CONFIG));
    fireEvent.click(useOnSite());
    // The Export panel is a native popover, closed in jsdom, so its button is found among hidden ones.
    fireEvent.click(screen.getByRole('button', { hidden: true, name: 'Remove custom theme' }));
    expect(localStorage.getItem(LIVE_THEME_KEY)).toBeNull();
    expect(useOnSite()).not.toBeChecked();
    rerender(toolbar({ ...STARTER_CONFIG, name: 'after' }));
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(siteTheme()).toBe('generic');
    expect(localStorage.getItem(CUSTOM_THEME_KEY)).toBeNull();
  });

  it('leaves live mode alone in a tab that still shows another palette', () => {
    // Another tab checked the box; this tab's document stays on generic until it reloads.
    storeTheme(CUSTOM_THEME_KEY, STARTER_CONFIG, 'light');
    startLive({ palette: 'generic', config: null });
    render(toolbar(STARTER_CONFIG));
    expect(useOnSite()).not.toBeChecked();
    expect(localStorage.getItem(LIVE_THEME_KEY)).not.toBeNull();
  });

  it('does not overwrite the applied theme when the generator opens with another config', async () => {
    const violet = { ...STARTER_CONFIG, name: 'violet' };
    storeTheme(CUSTOM_THEME_KEY, violet, 'light');
    applyThemeChoice({ palette: 'custom', scheme: 'light' }, 'violet');
    startLive({ palette: 'generic', config: null });
    render(toolbar(STARTER_CONFIG));
    expect(useOnSite()).toBeChecked();
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(siteTheme()).toBe('violet');
    expect(localStorage.getItem(CUSTOM_THEME_KEY)).toContain('violet');
  });

  it('disables it while the config has errors', () => {
    render(toolbar(STARTER_CONFIG, false));
    expect(useOnSite()).toBeDisabled();
  });
});
