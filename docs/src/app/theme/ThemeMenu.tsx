import { MenuButton, MenuItem, NavMenuColumn, NavMenuItem } from '@ksojecki/purpose-ui/navigation';
import { useSyncExternalStore } from 'react';
import {
  applyThemeChoice,
  currentThemeChoice,
  DEFAULT_THEME_CHOICE,
  PALETTES,
  themeName,
  type Palette,
  type Scheme,
} from './themeChoice';

const PALETTE_LABELS: Record<Palette, string> = {
  budget: 'Budget',
  generic: 'Generic',
  roadsign: 'Road sign',
  traffic: 'Traffic',
};

const SCHEME_LABELS: Record<Scheme, string> = { dark: 'Dark', light: 'Light' };

function readTheme() {
  return document.documentElement.dataset.theme ?? themeName(DEFAULT_THEME_CHOICE);
}

/** `theme-init.js` sets the theme before hydration; later changes come from `applyThemeChoice`. */
function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  return () => {
    observer.disconnect();
  };
}

/** Navbar megamenu item that switches the palette and the light or dark scheme of the whole site. */
export function ThemeMenu() {
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, () =>
    themeName(DEFAULT_THEME_CHOICE),
  );
  const choice = currentThemeChoice(theme);

  return (
    <NavMenuItem label="Theme">
      <NavMenuColumn title="Palette">
        {PALETTES.map((palette) => (
          <MenuItem active={palette === choice.palette} key={palette}>
            <MenuButton
              aria-pressed={palette === choice.palette}
              onClick={() => {
                applyThemeChoice({ ...choice, palette });
              }}
              type="button"
            >
              {PALETTE_LABELS[palette]}
            </MenuButton>
          </MenuItem>
        ))}
      </NavMenuColumn>
      <NavMenuColumn title="Mode">
        {(['light', 'dark'] as const).map((scheme) => (
          <MenuItem active={scheme === choice.scheme} key={scheme}>
            <MenuButton
              aria-pressed={scheme === choice.scheme}
              onClick={() => {
                applyThemeChoice({ ...choice, scheme });
              }}
              type="button"
            >
              {SCHEME_LABELS[scheme]}
            </MenuButton>
          </MenuItem>
        ))}
      </NavMenuColumn>
    </NavMenuItem>
  );
}
