import { Badge } from '@ksojecki/purpose-ui/feedback';
import { SegmentedControl } from '@ksojecki/purpose-ui/forms';
import type { GeneratedTheme } from '@ksojecki/purpose-ui/theme-generator';
import { useState, useSyncExternalStore } from 'react';
import { contrastSummary, PreviewApp } from './GeneratorSections';

type PreviewView = 'light' | 'dark' | 'both';

/** Tailwind's `xl`, where both schemes fit side by side. */
const WIDE_QUERY = '(min-width: 80rem)';

function subscribeWide(onChange: () => void) {
  const query = matchMedia(WIDE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const useWide = () =>
  useSyncExternalStore(
    subscribeWide,
    () => matchMedia(WIDE_QUERY).matches,
    () => false,
  );

/** The scheme switch, the contrast line and the sample app in the chosen schemes. */
export function PreviewStage({
  onShowContrast,
  target,
  theme,
}: {
  onShowContrast: () => void;
  target: string;
  theme: GeneratedTheme;
}) {
  const wide = useWide();
  const [view, setView] = useState<PreviewView>('both');
  const shown = !wide && view === 'both' ? 'light' : view;
  const failures = theme.report.some((pair) => !pair.pass);
  const options = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    ...(wide ? [{ value: 'both', label: 'Both' }] : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          label="Preview scheme"
          onChange={(next) => setView(next as PreviewView)}
          options={options}
          size="sm"
          value={shown}
        />
        <p className="flex items-center gap-2 text-sm">
          <Badge purpose={failures ? 'warning' : 'success'}>{failures ? 'Check' : 'Pass'}</Badge>
          {contrastSummary(theme.report, target)}.
          <button className="link" onClick={onShowContrast} type="button">
            Contrast report
          </button>
        </p>
      </div>
      <div className={shown === 'both' ? 'grid gap-4 xl:grid-cols-2' : 'grid'}>
        {shown !== 'dark' && <PreviewApp scheme="light" tokens={theme.light} />}
        {shown !== 'light' && <PreviewApp scheme="dark" tokens={theme.dark} />}
      </div>
    </div>
  );
}
