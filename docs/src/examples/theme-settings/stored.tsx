import {
  ThemeSettings,
  useStoredTheme,
  type ThemeSettingsLabels,
} from '@ksojecki/purpose-ui/theming';

const labels: ThemeSettingsLabels = {
  base: 'Brand colour',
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
  swatches: 'Theme colours',
  roles: { primary: 'Primary', secondary: 'Secondary', accent: 'Accent', neutral: 'Neutral' },
};

/** In an app, the stored theme applies to the whole page; here it only fills the form. */
export default function StoredThemeSettings() {
  const theme = useStoredTheme({ setDataTheme: false, storageKey: 'example-app-theme' });
  return (
    <ThemeSettings
      labels={labels}
      onChange={theme.setConfig}
      value={
        theme.config ?? {
          version: 1,
          name: 'app',
          harmony: { base: '#7a2f5a', scheme: 'analogous' },
        }
      }
    />
  );
}
