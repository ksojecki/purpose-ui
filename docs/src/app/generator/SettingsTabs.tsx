import { SegmentedControl } from '@ksojecki/purpose-ui/forms';
import type { TabItem } from '@ksojecki/purpose-ui/navigation';
import type { ContrastPair, ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import type { ReactNode } from 'react';
import { ContrastReport } from './GeneratorSections';
import { ShapeControls } from './ShapeControls';

export type TabId = 'colours' | 'shape' | 'contrast' | 'export';

interface SettingsProps {
  config: ThemeConfigInput;
  onChange: (config: ThemeConfigInput) => void;
}

const RADIUS_PRESETS = ['sharp', 'soft', 'round'] as const;
const RADIUS_LABELS = { sharp: 'Sharp', soft: 'Soft', round: 'Round' };

/** Corner preset, border width, radii and token overrides. */
export function ShapeTab({ config, onChange }: SettingsProps) {
  const radius = config.shape?.radius;
  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl
        label="Corner preset"
        onChange={(next) => {
          const preset = RADIUS_PRESETS.find((item) => item === next);
          if (preset) {
            onChange({ ...config, shape: { ...config.shape, radius: preset } });
          }
        }}
        options={RADIUS_PRESETS.map((value) => ({ value, label: RADIUS_LABELS[value] }))}
        value={typeof radius === 'string' ? radius : ''}
      />
      <ShapeControls config={config} onChange={onChange} />
    </div>
  );
}

/** Contrast target and the full report. */
export function ContrastTab({
  config,
  onChange,
  report,
  target,
}: SettingsProps & { report: ContrastPair[] | undefined; target: string }) {
  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl
        label="Contrast target"
        onChange={(next) => onChange({ ...config, contrast: next === 'AAA' ? 'AAA' : 'AA' })}
        options={[
          { value: 'AA', label: 'AA' },
          { value: 'AAA', label: 'AAA' },
        ]}
        value={target}
      />
      {report && <ContrastReport report={report} target={target} />}
    </div>
  );
}

/** The generator's tabs, in order. */
export function settingsTabs(content: {
  colours: ReactNode;
  shape: ReactNode;
  contrast: ReactNode;
  exports: ReactNode;
}): TabItem[] {
  return [
    { id: 'colours', label: 'Colours', content: content.colours },
    { id: 'shape', label: 'Shape', content: content.shape },
    { id: 'contrast', label: 'Contrast', content: content.contrast },
    { id: 'export', label: 'Export', content: content.exports },
  ];
}
