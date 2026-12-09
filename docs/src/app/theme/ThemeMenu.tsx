import { TbPalette } from '@ksojecki/purpose-ui/icons';
import {
  Dropdown,
  Link,
  Menu,
  MenuButton,
  MenuItem,
  MenuTitle,
} from '@ksojecki/purpose-ui/navigation';
import { useStoredTheme } from '@ksojecki/purpose-ui/theming';
import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  applyThemeChoice,
  currentThemeChoice,
  CUSTOM_THEME_KEY,
  DEFAULT_THEME_CHOICE,
  isBuiltInTheme,
  PALETTES,
  STYLES,
  themeName,
  type Palette,
  type Scheme,
  type Style,
} from './themeChoice';
import { stopLive } from './liveTheme';

const PALETTE_LABELS: Record<Palette, string> = {
  budget: 'Budget',
  custom: 'Custom',
  generic: 'Generic',
  roadsign: 'Road sign',
  traffic: 'Traffic',
};

const SCHEME_LABELS: Record<Scheme, string> = { dark: 'Dark', light: 'Light' };

const STYLE_LABELS: Record<Style, string> = { default: 'Default', tactile: 'Tactile' };

export const GENERATOR_PATH = '/theme-generator/';

function readTheme() {
  return document.documentElement.dataset.theme ?? themeName(DEFAULT_THEME_CHOICE);
}

function readStyle(): Style {
  return document.documentElement.dataset.style === 'tactile' ? 'tactile' : 'default';
}

/** `theme-init.js` sets the theme before hydration; later changes come from `applyThemeChoice`. */
function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme', 'data-style'] });
  return () => {
    observer.disconnect();
  };
}

const noSubscription = () => () => undefined;

/**
 * The stored custom theme, kept installed while `ThemeMenu` sets `data-theme`. Falls back to `generic`
 * when the site shows a custom theme that is no longer stored (removed in another tab, or corrupt).
 */
export function useCustomTheme() {
  const { config } = useStoredTheme({ setDataTheme: false, storageKey: CUSTOM_THEME_KEY });
  // False while hydrating, when stored values still read as their server snapshot.
  const hydrated = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, () =>
    themeName(DEFAULT_THEME_CHOICE),
  );
  const style = useSyncExternalStore(subscribeToTheme, readStyle, () => 'default' as const);
  const customName = config?.name;

  useEffect(() => {
    if (!hydrated || isBuiltInTheme(theme)) {
      return;
    }
    const scheme = theme.endsWith('-dark') ? 'dark' : 'light';
    if (customName === undefined) {
      applyThemeChoice({ palette: 'generic', scheme, style: readStyle() });
    } else if (theme !== customName && theme !== `${customName}-dark`) {
      // Another tab saved Custom under a new name; keep this tab's mode without storing it.
      document.documentElement.dataset.theme = themeName({ palette: 'custom', scheme }, customName);
    }
  }, [customName, hydrated, theme]);

  return {
    choice: { ...currentThemeChoice(theme, customName), style },
    customName,
    customStyle: config?.style ?? 'default',
  };
}

/** Icon button in the header that opens the palette and light or dark choices for the whole site. */
export function ThemeMenu() {
  const { choice, customName, customStyle } = useCustomTheme();
  // A custom theme carries its Tactile or Default choice in its own config, set in the generator.
  const styleLocked = choice.palette === 'custom';
  const shownStyle = styleLocked ? customStyle : (choice.style ?? 'default');
  const palettes: Palette[] = customName === undefined ? [...PALETTES] : [...PALETTES, 'custom'];
  // Theme choices keep the menu open so visitors can compare; leaving for the builder closes it.
  const [open, setOpen] = useState(false);

  return (
    <Dropdown
      align="end"
      onOpenChange={setOpen}
      open={open}
      contentClassName="w-56"
      trigger={<TbPalette aria-hidden="true" className="size-5" />}
      triggerLabel="Theme"
      triggerSize="sm"
      triggerSquare
      triggerPurpose="dismiss"
    >
      <Menu size="sm">
        <MenuTitle>Palette</MenuTitle>
        {palettes.map((palette) => (
          <MenuItem active={palette === choice.palette} key={palette}>
            <MenuButton
              aria-pressed={palette === choice.palette}
              onClick={() => {
                // Picking another palette ends "Use on this site"; its restore point no longer applies.
                if (palette !== 'custom') {
                  stopLive();
                }
                applyThemeChoice({ ...choice, palette }, customName);
              }}
              type="button"
            >
              {PALETTE_LABELS[palette]}
            </MenuButton>
          </MenuItem>
        ))}
        <MenuTitle>Mode</MenuTitle>
        {(['light', 'dark'] as const).map((scheme) => (
          <MenuItem active={scheme === choice.scheme} key={scheme}>
            <MenuButton
              aria-pressed={scheme === choice.scheme}
              onClick={() => {
                applyThemeChoice({ ...choice, scheme }, customName);
              }}
              type="button"
            >
              {SCHEME_LABELS[scheme]}
            </MenuButton>
          </MenuItem>
        ))}
        <MenuTitle>Style</MenuTitle>
        {STYLES.map((style) => (
          <MenuItem active={style === shownStyle} key={style}>
            <MenuButton
              aria-pressed={style === shownStyle}
              disabled={styleLocked}
              onClick={() => {
                applyThemeChoice({ ...choice, style }, customName);
              }}
              type="button"
            >
              {STYLE_LABELS[style]}
            </MenuButton>
          </MenuItem>
        ))}
        {/* Below `md` the header hides the theme builder button, so the menu offers it instead. */}
        <li className="md:hidden">
          <Link
            onClick={() => {
              setOpen(false);
            }}
            to={GENERATOR_PATH}
          >
            Theme builder
          </Link>
        </li>
      </Menu>
    </Dropdown>
  );
}
