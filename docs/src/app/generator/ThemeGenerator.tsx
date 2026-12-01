import { Alert } from '@ksojecki/purpose-ui/feedback';
import { Input } from '@ksojecki/purpose-ui/forms';
import { Section } from '@ksojecki/purpose-ui/layout';
import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { ThemeSettings, type ThemeSettingsLabels } from '@ksojecki/purpose-ui/theming';
import { useState, useSyncExternalStore } from 'react';
import { ExportActions, SiteActions } from './GeneratorActions';
import {
  configFromHash,
  DRAFT_KEY,
  generated,
  readConfigText,
  STARTER_CONFIG,
} from './generatorConfig';
import { ContrastReport, PreviewPane, SeedControls } from './GeneratorSections';
import { ShapeControls } from './ShapeControls';

const SETTINGS_LABELS: ThemeSettingsLabels = {
  base: 'Base colour',
  basePicker: 'Base colour picker',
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
  swatches: 'Seed colours',
  roles: { primary: 'Primary', secondary: 'Secondary', accent: 'Accent', neutral: 'Neutral' },
};

function saveDraft(config: ThemeConfigInput) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(config));
  } catch {
    // The draft then lasts for this page only.
  }
}

function initialConfig() {
  const shared = configFromHash(location.hash);
  if (shared?.ok) {
    return shared.config;
  }
  try {
    const draft = readConfigText(localStorage.getItem(DRAFT_KEY) ?? '');
    return draft.ok ? draft.config : undefined;
  } catch {
    return undefined;
  }
}

const noSubscription = () => () => undefined;

/** Theme generator: a harmony, pinned seeds, previews, the contrast report and export. */
export function ThemeGenerator() {
  // The pre-rendered page shows the starter; after hydration the share link or draft replaces it.
  const hydrated = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  return <Generator key={String(hydrated)} restore={hydrated} />;
}

function Generator({ restore }: { restore: boolean }) {
  const [config, setDraft] = useState<ThemeConfigInput>(
    () => (restore ? initialConfig() : undefined) ?? STARTER_CONFIG,
  );
  const setConfig = (next: ThemeConfigInput) => {
    setDraft(next);
    saveDraft(next);
  };
  const { theme, css, errors, seeds } = generated(config);
  // The name error shows on its field only, so it is announced once.
  const nameError = errors.find((error) => error.startsWith('name:'));
  const otherErrors = errors.filter((error) => error !== nameError);
  const contrast = config.contrast ?? 'AA';

  return (
    <div className="flex flex-col gap-10">
      <Section appearance="plain" title="Harmony">
        <Input
          error={nameError}
          hint="The dark theme is called <name>-dark."
          label="Theme name"
          onChange={(event) => setConfig({ ...config, name: event.target.value })}
          value={config.name}
        />
        <ThemeSettings labels={SETTINGS_LABELS} onChange={setConfig} value={config} />
      </Section>
      <SeedControls config={config} onChange={setConfig} seeds={seeds} />
      <ShapeControls config={config} onChange={setConfig} />
      {otherErrors.length > 0 && <Alert purpose="error">{otherErrors.join(' ')}</Alert>}
      {theme && (
        <Section appearance="plain" title="Preview">
          <div className="grid gap-4 lg:grid-cols-2">
            <PreviewPane scheme="light" tokens={theme.light} />
            <PreviewPane scheme="dark" tokens={theme.dark} />
          </div>
        </Section>
      )}
      {theme && <ContrastReport report={theme.report} target={contrast} />}
      <SiteActions config={config} valid={theme !== undefined} />
      <ExportActions config={config} css={css} onLoad={setConfig} />
    </div>
  );
}
