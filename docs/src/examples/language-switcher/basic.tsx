import { useState } from 'react';
import { LanguageSwitcher } from '@ksojecki/purpose-ui/navigation';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'pl', name: 'Polski' },
  { code: 'de', name: 'Deutsch' },
];

export default function LanguageSwitcherBasic() {
  const [language, setLanguage] = useState('en');
  return (
    <div className="flex min-h-48 items-start justify-end">
      <LanguageSwitcher
        label="Language"
        languages={languages}
        onSelect={setLanguage}
        value={language}
      />
    </div>
  );
}
