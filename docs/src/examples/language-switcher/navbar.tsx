import { useState } from 'react';
import { LanguageSwitcher, NavMenu, NavMenuItem } from '@ksojecki/purpose-ui/navigation';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'pl', name: 'Polski' },
];

export default function LanguageSwitcherNavbar() {
  const [language, setLanguage] = useState('pl');
  return (
    <header className="navbar paper-navbar min-h-56 items-start gap-3 rounded-box px-4">
      <span className="py-2 font-semibold">Brand</span>
      <NavMenu label="Main menu">
        <NavMenuItem label="Settings">
          <LanguageSwitcher
            label="Language"
            languages={languages}
            onSelect={setLanguage}
            value={language}
            variant="column"
          />
        </NavMenuItem>
      </NavMenu>
    </header>
  );
}
