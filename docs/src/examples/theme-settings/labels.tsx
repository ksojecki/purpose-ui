import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { ThemeSettings, type ThemeSettingsLabels } from '@ksojecki/purpose-ui/theming';
import { useState } from 'react';

const labels: ThemeSettingsLabels = {
  base: 'Brand colour',
  basePicker: 'Pick a brand colour',
  scheme: 'Colour scheme',
  schemes: {
    monochromatic: 'One hue',
    analogous: 'Neighbours',
    complementary: 'Opposite',
    'split-complementary': 'Split opposite',
    triadic: 'Three hues',
    tetradic: 'Four hues',
  },
  radius: 'Corners',
  radii: { sharp: 'Sharp', soft: 'Soft', round: 'Round' },
  contrast: 'Contrast',
  contrastTargets: { AA: 'Standard', AAA: 'High' },
  navbar: 'Top bar',
  navbars: { plain: 'Page', light: 'Light', strong: 'Dark' },
  swatches: 'Theme colours',
  roles: { primary: 'Primary', secondary: 'Secondary', accent: 'Accent', neutral: 'Neutral' },
};

/** Labels in the app's own words; the app keeps the config in its state. */
export default function OwnLabels() {
  const [config, setConfig] = useState<ThemeConfigInput>({
    version: 1,
    name: 'app',
    harmony: { base: '#7a2f5a', scheme: 'analogous' },
  });
  return <ThemeSettings labels={labels} onChange={setConfig} value={config} />;
}
