import { useEffect, useMemo, useState } from 'react';
import { Button } from '@ksojecki/purpose-ui/actions';
import { Alert } from '@ksojecki/purpose-ui/feedback';
import {
  defaultThemeConfig,
  generateTheme,
  themeCss,
  type Scheme,
  type ThemeConfig,
  type ThemeToken,
} from '@ksojecki/purpose-ui/theme-generator';
import pkg from '../../../package.json';
import { initialConfig, storeConfig } from '../lib/themeGeneratorConfig';
import { NameField, SeedColours, ShapeControls, StatusColours } from './ThemeControls';
import ThemeContrast from './ThemeContrast';
import ThemeExport from './ThemeExport';
import ThemeOverrides from './ThemeOverrides';
import ThemePreviews from './ThemePreviews';

function withOverride(
  config: ThemeConfig,
  scheme: Scheme,
  token: ThemeToken,
  value: string | undefined,
) {
  const values = { ...config.overrides?.[scheme] };
  if (value === undefined) {
    delete values[token];
  } else {
    values[token] = value;
  }
  return { ...config, overrides: { ...config.overrides, [scheme]: values } };
}

/** Theme generator: edits a theme config, previews both schemes and exports the JSON and CSS. */
export default function ThemeGenerator() {
  const [start] = useState(initialConfig);
  const [config, setConfig] = useState<ThemeConfig>(start.config);
  const [revision, setRevision] = useState(0);
  const [loadError, setLoadError] = useState(start.error);
  const theme = useMemo(() => generateTheme(config), [config]);
  const css = useMemo(() => themeCss(theme, { version: pkg.version }), [theme]);
  useEffect(() => storeConfig(config), [config]);

  const update = (next: Partial<ThemeConfig>) => setConfig((current) => ({ ...current, ...next }));
  const replace = (next: ThemeConfig) => {
    setConfig(next);
    setRevision((current) => current + 1);
    setLoadError(undefined);
  };

  return (
    <div className="flex flex-col gap-12">
      {loadError && (
        <Alert purpose="error" variant="soft">
          <span className="whitespace-pre-line">{loadError}</span>
        </Alert>
      )}
      <div className="grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <form className="flex flex-col gap-6" onSubmit={(event) => event.preventDefault()}>
          <NameField config={config} key={revision} update={update} />
          <SeedColours config={config} update={update} />
          <StatusColours config={config} theme={theme} update={update} />
          <ShapeControls config={config} update={update} />
          <ThemeOverrides
            config={config}
            setOverride={(scheme, token, value) =>
              setConfig((current) => withOverride(current, scheme, token, value))
            }
            theme={theme}
          />
          <Button onClick={() => replace({ ...defaultThemeConfig })} size="sm" tone="ghost">
            Reset to defaults
          </Button>
        </form>
        <ThemePreviews name={config.name} theme={theme} />
      </div>
      <ThemeContrast target={config.contrast ?? 'AA'} theme={theme} />
      <ThemeExport config={config} css={css} onLoad={replace} onLoadError={setLoadError} />
    </div>
  );
}
