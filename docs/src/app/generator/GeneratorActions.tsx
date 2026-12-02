import { Button } from '@ksojecki/purpose-ui/actions';
import { FileInput } from '@ksojecki/purpose-ui/forms';
import { Section } from '@ksojecki/purpose-ui/layout';
import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { useStoredTheme } from '@ksojecki/purpose-ui/theming';
import { useState } from 'react';
import { applyThemeChoice, CUSTOM_THEME_KEY } from '../theme/themeChoice';
import { useCustomTheme } from '../theme/ThemeMenu';
import { configJson, readConfigText, shareHash } from './generatorConfig';

function download(name: string, type: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/** Saves the theme as this site's Custom palette, or removes it. */
export function SiteActions({ config, valid }: { config: ThemeConfigInput; valid: boolean }) {
  const stored = useStoredTheme({ setDataTheme: false, storageKey: CUSTOM_THEME_KEY });
  const { choice } = useCustomTheme();
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        disabled={!valid}
        onClick={() => {
          stored.setConfig(config);
          applyThemeChoice({ ...choice, palette: 'custom' }, config.name);
        }}
        purpose="confirm"
        type="button"
      >
        Use on this site
      </Button>
      {stored.config !== null && (
        <Button
          onClick={() => {
            stored.clear();
            applyThemeChoice({ ...choice, palette: 'generic' });
          }}
          type="button"
        >
          Remove custom theme
        </Button>
      )}
    </div>
  );
}

/** Downloads, share link, file loading and the CLI command. */
export function ExportActions({
  config,
  css,
  onLoad,
}: {
  config: ThemeConfigInput;
  css: string | undefined;
  onLoad: (config: ThemeConfigInput) => void;
}) {
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [shared, setShared] = useState(false);

  async function copyLink() {
    await navigator.clipboard.writeText(
      `${location.origin}${location.pathname}${shareHash(config)}`,
    );
    setShared(true);
  }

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
    <Section appearance="plain" title="Export">
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={css === undefined}
          onClick={() => download(`${config.name}.json`, 'application/json', configJson(config))}
          type="button"
        >
          Download JSON
        </Button>
        <Button
          disabled={css === undefined}
          onClick={() => css && download(`${config.name}.css`, 'text/css', css)}
          type="button"
        >
          Download CSS
        </Button>
        <Button disabled={css === undefined} onClick={() => void copyLink()} type="button">
          {shared ? 'Link copied' : 'Copy share link'}
        </Button>
      </div>
      <FileInput
        accept="application/json,.json"
        error={loadErrors.length > 0 ? loadErrors.join(' ') : undefined}
        label="Load a config file"
        onChange={(event) => void load(event.target.files?.[0])}
      />
      <pre className="docs-code overflow-x-auto text-sm">
        <code>{`npx purpose-ui-theme build ${config.name}.json -o src/${config.name}.css\n\n/* app.css */\n@import 'tailwindcss';\n@import '@ksojecki/purpose-ui/styles/generic.css';\n@import './${config.name}.css';`}</code>
      </pre>
    </Section>
  );
}
