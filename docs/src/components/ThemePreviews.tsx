import { useState } from 'react';
import { SegmentedControl } from '@ksojecki/purpose-ui/forms';
import type { GeneratedTheme } from '@ksojecki/purpose-ui/theme-generator';
import ThemePreview from './ThemePreview';

/** Light and dark previews: both on wide screens, one at a time behind a switch on narrow ones. */
export default function ThemePreviews({ name, theme }: { name: string; theme: GeneratedTheme }) {
  const [scheme, setScheme] = useState<'light' | 'dark'>('light');
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="lg:hidden">
        <SegmentedControl
          fullWidth
          label="Preview scheme"
          onChange={(value) => setScheme(value === 'dark' ? 'dark' : 'light')}
          options={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
          value={scheme}
        />
      </div>
      <ThemePreview
        className={scheme === 'light' ? undefined : 'max-lg:hidden'}
        label={name}
        scheme="light"
        tokens={theme.light}
      />
      <ThemePreview
        className={scheme === 'dark' ? undefined : 'max-lg:hidden'}
        label={`${name}-dark`}
        scheme="dark"
        tokens={theme.dark}
      />
    </div>
  );
}
