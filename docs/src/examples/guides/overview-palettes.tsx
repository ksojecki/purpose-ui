import { Paragraph } from '@ksojecki/purpose-ui/typography';
import { useSyncExternalStore } from 'react';
import OverviewCard from './overview';

type Palette = 'generic' | 'ocean' | 'forest' | 'ember';

// Phones show two palettes; the other two appear from `md`.
const PALETTES: { name: Palette; hiddenOnMobile: boolean }[] = [
  { name: 'generic', hiddenOnMobile: false },
  { name: 'ocean', hiddenOnMobile: false },
  { name: 'forest', hiddenOnMobile: true },
  { name: 'ember', hiddenOnMobile: true },
];

// Follows the page: dark when the theme on <html> is a dark one.
function subscribeToPageTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });

  return () => observer.disconnect();
}

function readPageScheme() {
  return document.documentElement.dataset.theme?.endsWith('-dark') ? 'dark' : 'light';
}

export default function OverviewPalettesExample() {
  const scheme = useSyncExternalStore(subscribeToPageTheme, readPageScheme, () => 'light');
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {PALETTES.map((palette) => (
        <div
          className={
            palette.hiddenOnMobile ? 'hidden md:flex flex-col gap-2' : 'flex flex-col gap-2'
          }
          key={palette.name}
        >
          <Paragraph className="text-sm" tone="muted">
            {palette.name}
          </Paragraph>
          <div data-theme={scheme === 'dark' ? `${palette.name}-dark` : palette.name}>
            <OverviewCard />
          </div>
        </div>
      ))}
    </div>
  );
}
