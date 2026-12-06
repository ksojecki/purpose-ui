import { Dropdown } from './Dropdown';
import { Menu, MenuButton, MenuItem } from './Menu';
import { NavMenuColumn, NavMenuItem } from './NavMenu';

export interface LanguageOption {
  /** Language code passed to `onSelect`, such as `pl`. */
  code: string;
  /** Name shown in the list, written in that language, such as "Polski". */
  name: string;
}

export type LanguageSwitcherVariant = 'dropdown' | 'nav' | 'column';

export interface LanguageSwitcherProps {
  /** Accessible name of the switcher (the dropdown trigger adds the current code); also the title of the `nav` and `column` forms. */
  label: string;
  languages: LanguageOption[];
  /** Code of the current language. */
  value: string;
  /** Called with the chosen code. The app changes and stores the language. */
  onSelect: (code: string) => void;
  /**
   * `dropdown` shows the current code on a trigger, `nav` is a navbar megamenu item, and `column` is a titled column for a parent `NavMenuItem`.
   * @default 'dropdown'
   */
  variant?: LanguageSwitcherVariant;
}

/**
 * Language choice for the navbar. It neither changes nor stores the language; wire `onSelect` to the app's i18n.
 *
 * @intent language switcher, locale picker, change language
 *
 * @example
 * ```tsx
 * <LanguageSwitcher
 *   label="Language"
 *   languages={[
 *     { code: 'en', name: 'English' },
 *     { code: 'pl', name: 'Polski' },
 *   ]}
 *   onSelect={(code) => void i18n.changeLanguage(code)}
 *   value={i18n.resolvedLanguage ?? 'en'}
 * />
 * ```
 */
export function LanguageSwitcher({
  label,
  languages,
  onSelect,
  value,
  variant = 'dropdown',
}: LanguageSwitcherProps) {
  const entries = languages.map((language) => (
    <MenuItem active={language.code === value} key={language.code}>
      <MenuButton
        aria-pressed={language.code === value}
        lang={language.code}
        onClick={() => {
          onSelect(language.code);
        }}
      >
        {language.name}
      </MenuButton>
    </MenuItem>
  ));

  if (variant === 'column') {
    return <NavMenuColumn title={label}>{entries}</NavMenuColumn>;
  }

  if (variant === 'nav') {
    return (
      <NavMenuItem label={label}>
        <NavMenuColumn title={label}>{entries}</NavMenuColumn>
      </NavMenuItem>
    );
  }

  // The accessible name includes the visible code, so speech input can target the trigger by what it shows.
  const code = value.toUpperCase();
  return (
    <Dropdown
      align="end"
      closeOnSelect
      trigger={code}
      triggerLabel={`${label}: ${code}`}
      triggerSize="sm"
      triggerPurpose="dismiss"
    >
      <Menu>{entries}</Menu>
    </Dropdown>
  );
}
