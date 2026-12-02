import { Alert } from '@ksojecki/purpose-ui/feedback';
import { Tabs } from '@ksojecki/purpose-ui/navigation';
import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { useState, useSyncExternalStore } from 'react';
import { ColoursTab } from './ColoursTab';
import { ExportTab } from './ExportTab';
import {
  configFromHash,
  DRAFT_KEY,
  generated,
  readConfigText,
  STARTER_CONFIG,
} from './generatorConfig';
import { PreviewStage, type PreviewView } from './PreviewStage';
import { ContrastTab, settingsTabs, ShapeTab, type TabId } from './SettingsTabs';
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

/** Theme generator: tabbed controls beside a live preview of the theme. */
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
  const [tab, setTab] = useState<TabId>('colours');
  // Kept here so the choice survives errors that hide the preview.
  const [view, setView] = useState<PreviewView>('light');
  const draft = useDraftSaving();
  const setConfig = (next: ThemeConfigInput) => {
    setDraft(next);
    draft.schedule(next);
  };
  const { theme, css, errors, seeds } = generated(config);
  // The name error shows on its field only, so it is announced once.
  const nameError = errors.find((error) => error.startsWith('name:'));
  const otherErrors = errors.filter((error) => error !== nameError);
  const contrast = config.contrast ?? 'AA';

  const items = settingsTabs({
    colours: (
      <ColoursTab config={config} nameError={nameError} onChange={setConfig} seeds={seeds} />
    ),
    shape: <ShapeTab config={config} onChange={setConfig} />,
    contrast: (
      <ContrastTab config={config} onChange={setConfig} report={theme?.report} target={contrast} />
    ),
    exports: <ExportTab config={config} css={css} onLoad={setConfig} />,
  });

  return (
    <div className="flex flex-col gap-4" onPointerUp={draft.flush}>
      {otherErrors.length > 0 && <Alert purpose="error">{otherErrors.join(' ')}</Alert>}
      <Workbench
        controls={
          <Tabs
            items={items}
            label="Theme settings"
            onValueChange={(id) => setTab(id as TabId)}
            value={tab}
          />
        }
        preview={
          theme ? (
            <PreviewStage
              onShowContrast={() => setTab('contrast')}
              onViewChange={setView}
              target={contrast}
              theme={theme}
              view={view}
            />
          ) : (
            <Alert purpose="warning">Fix the errors to see the preview.</Alert>
          )
        }
      />
    </div>
  );
}
