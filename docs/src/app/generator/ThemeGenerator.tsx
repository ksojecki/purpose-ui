import { Alert } from '@ksojecki/purpose-ui/feedback';
import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { useState, useSyncExternalStore } from 'react';
import { ControlRail } from './ControlRail';
import { GeneratorToolbar } from './GeneratorToolbar';
import {
  configFromHash,
  DRAFT_KEY,
  generated,
  readConfigText,
  STARTER_CONFIG,
} from './generatorConfig';
import { PreviewStage, type PreviewOptions } from './PreviewStage';
import { useDraftSaving } from './useDraftSaving';
import { Workbench } from './Workbench';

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

/** Theme generator: a toolbar, one control rail and a live preview of the theme. */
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
  // Kept here so the choice survives errors that hide the preview.
  const [preview, setPreview] = useState<PreviewOptions>({
    view: 'both',
    screen: 'budget',
    showRoles: false,
  });
  const draft = useDraftSaving();
  const setConfig = (next: ThemeConfigInput) => {
    setDraft(next);
    draft.schedule(next);
  };
  const { theme, css, errors, seeds } = generated(config);
  // The name error shows on its field only, so it is announced once.
  const nameError = errors.find((error) => error.startsWith('name:'));
  const otherErrors = errors.filter((error) => error !== nameError);

  return (
    <div className="flex flex-col gap-4" onPointerUp={draft.flush}>
      <GeneratorToolbar
        config={config}
        css={css}
        nameError={nameError}
        onChange={setConfig}
        report={theme?.report}
      />
      {otherErrors.length > 0 && (
        <Alert emphasis="high" purpose="error">
          {otherErrors.join(' ')}
        </Alert>
      )}
      <Workbench
        controls={<ControlRail config={config} onChange={setConfig} seeds={seeds} />}
        preview={
          theme ? (
            <PreviewStage
              onOptionsChange={setPreview}
              onThemeStyleChange={(style) => setConfig({ ...config, style })}
              options={preview}
              theme={theme}
              themeStyle={config.style ?? 'default'}
            />
          ) : (
            <Alert purpose="warning">Fix the errors to see the preview.</Alert>
          )
        }
      />
    </div>
  );
}
