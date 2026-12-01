import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { ThemeSettings, type ThemeSettingsLabels } from '@ksojecki/purpose-ui/theming';
import { useState } from 'react';

const labels: ThemeSettingsLabels = {
  base: 'Base colour',
  basePicker: 'Pick a brand colour',
  scheme: 'Harmony',
  schemes: {
    monochromatic: 'Monochromatic',
    analogous: 'Analogous',
    complementary: 'Complementary',
    'split-complementary': 'Split complementary',
    triadic: 'Triadic',
    tetradic: 'Tetradic',
  },
  radius: 'Corners',
  radii: { sharp: 'Sharp', soft: 'Soft', round: 'Round' },
  contrast: 'Contrast target',
  contrastTargets: { AA: 'AA', AAA: 'AAA' },
  swatches: 'Theme colours',
  roles: { primary: 'Primary', secondary: 'Secondary', accent: 'Accent', neutral: 'Neutral' },
};

export default function ThemeSettingsExample() {
  const [config, setConfig] = useState<ThemeConfigInput>({
    version: 1,
    name: 'mine',
    harmony: { base: '#2f6b7a', scheme: 'triadic' },
  });
  return <ThemeSettings labels={labels} onChange={setConfig} value={config} />;
}
