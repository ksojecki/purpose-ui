import { Button } from '@ksojecki/purpose-ui/actions';
import { Checkbox, FileInput } from '@ksojecki/purpose-ui/forms';
import { Dropdown } from '@ksojecki/purpose-ui/navigation';
import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { useStoredTheme } from '@ksojecki/purpose-ui/theming';
import { useEffect, useRef, useState } from 'react';
import { CodeBlock } from '../code/CodeBlock';
import { DocsLink } from '../mdx/DocsLink';
import { applyThemeChoice, CUSTOM_THEME_KEY } from '../theme/themeChoice';
import { useCustomTheme } from '../theme/ThemeMenu';
import { configJson, readConfigText, shareHash } from './generatorConfig';
import { startLive, stopLive, useLiveTheme } from '../theme/liveTheme';

function download(name: string, type: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/** The shell command that builds the stylesheet for a theme called `name`. */
export function buildCommand(name: string) {
  return `npx purpose-ui-theme build ${name}.json -o src/${name}.theme.css`;
}

/** The stylesheet imports that load the generated theme. */
export function stylesheetImports(name: string) {
  return `/* app.css */\n@import 'tailwindcss';\n@import '@ksojecki/purpose-ui/theme.css';\n@import './${name}.theme.css';\n@plugin 'daisyui' { themes: false; }\n@source '../node_modules/@ksojecki/purpose-ui/dist';`;
}

/** Wait after the last edit before saving, so dragging a slider or typing does not rebuild every step. */
const LIVE_DELAY_MS = 150;

/**
 * While checked, saves every valid change as this site's Custom palette and keeps the site on it.
 * Unchecking restores what the site showed before: its palette and any custom theme saved then.
 */
export function UseOnSiteCheckbox({ config, valid }: { config: ThemeConfigInput; valid: boolean }) {
  const {
    clear,
    config: savedConfig,
    setConfig,
  } = useStoredTheme({
    setDataTheme: false,
    storageKey: CUSTOM_THEME_KEY,
  });
  const { choice } = useCustomTheme();
  const live = useLiveTheme();
  const checked = live !== null && choice.palette === 'custom';
  const { scheme, style } = choice;
  // The config the site already shows. Opening the generator mounts a starter or draft config that
  // may differ from the saved theme, so only a later edit is saved.
  const applied = useRef(config);

  useEffect(() => {
    if (!checked || !valid || config === applied.current) {
      return undefined;
    }
    const timer = setTimeout(() => {
      applied.current = config;
      setConfig(config);
      applyThemeChoice({ palette: 'custom', scheme, style }, config.name);
    }, LIVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [checked, config, scheme, setConfig, style, valid]);

  function start() {
    const snapshot = { palette: choice.palette, config: savedConfig };
    applied.current = config;
    setConfig(config);
    applyThemeChoice({ palette: 'custom', scheme, style }, config.name);
    startLive(snapshot);
  }

  function stop() {
    if (live === null) {
      return;
    }
    stopLive();
    if (live.config === null) {
      clear();
    } else {
      setConfig(live.config);
    }
    applyThemeChoice({ palette: live.palette, scheme, style }, live.config?.name);
  }

  return (
    <Checkbox
      checked={checked}
      controlSize="sm"
      disabled={!valid && !checked}
      label="Use on this site"
      onChange={(event) => {
        if (event.target.checked) {
          start();
        } else {
          stop();
        }
      }}
    />
  );
}

/** Removes the saved Custom palette and switches the site back to generic; hidden when none is saved. */
function RemoveCustomTheme() {
  const stored = useStoredTheme({
    setDataTheme: false,
    storageKey: CUSTOM_THEME_KEY,
  });
  const { choice } = useCustomTheme();
  if (stored.config === null) {
    return null;
  }
  return (
    <Button
      className="self-start"
      onClick={() => {
        stopLive();
        stored.clear();
        applyThemeChoice({ ...choice, palette: 'generic' });
      }}
      size="sm"
      type="button"
    >
      Remove custom theme
    </Button>
  );
}

/** Copies a link that restores this config. */
export function ShareButton({ config, valid }: { config: ThemeConfigInput; valid: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      disabled={!valid}
      onClick={() => {
        void navigator.clipboard
          .writeText(`${location.origin}${location.pathname}${shareHash(config)}`)
          .then(() => setCopied(true));
      }}
      size="sm"
      type="button"
      variant="outline"
    >
      {copied ? 'Link copied' : 'Share'}
    </Button>
  );
}

/** Downloads, file loading, removing the site theme and the CLI snippet in one menu. */
export function ExportMenu({
  config,
  css,
  onLoad,
}: {
  config: ThemeConfigInput;
  css: string | undefined;
  onLoad: (config: ThemeConfigInput) => void;
}) {
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const valid = css !== undefined;

  async function load(file: File | undefined) {
    if (file === undefined) {
      return;
    }
    const result = readConfigText(await file.text());
    setLoadErrors(result.ok ? [] : result.errors);
    if (result.ok) {
      onLoad(result.config);
    }
  }

  return (
    <Dropdown align="end" contentClassName="w-[min(24rem,90vw)]" trigger="Export" triggerSize="sm">
      <div className="flex flex-col gap-4 p-2">
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={!valid}
            onClick={() => download(`${config.name}.json`, 'application/json', configJson(config))}
            size="sm"
            type="button"
          >
            Download JSON
          </Button>
          <Button
            disabled={!valid}
            onClick={() => css && download(`${config.name}.theme.css`, 'text/css', css)}
            size="sm"
            type="button"
          >
            Download CSS
          </Button>
        </div>
        <FileInput
          accept="application/json,.json"
          error={loadErrors.length > 0 ? loadErrors.join(' ') : undefined}
          label="Load a config file"
          onChange={(event) => void load(event.target.files?.[0])}
        />
        <RemoveCustomTheme />
        <CodeBlock language="sh" source={buildCommand(config.name)} />
        <CodeBlock language="css" source={stylesheetImports(config.name)} />
        <p className="text-sm">
          To switch themes at runtime, see{' '}
          <DocsLink href="/theming/#runtime-themes">Theming</DocsLink>.
        </p>
      </div>
    </Dropdown>
  );
}
