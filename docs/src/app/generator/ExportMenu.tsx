import { Button } from '@ksojecki/purpose-ui/actions';
import { FileInput } from '@ksojecki/purpose-ui/forms';
import { Dropdown } from '@ksojecki/purpose-ui/navigation';
import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { useStoredTheme } from '@ksojecki/purpose-ui/theming';
import { useState } from 'react';
import { DocsLink } from '../mdx/DocsLink';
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

/** The CLI command and stylesheet imports for a theme called `name`. */
export function cliSnippet(name: string) {
  return `npx purpose-ui-theme build ${name}.json -o src/${name}.theme.css\n\n/* app.css */\n@import 'tailwindcss';\n@import '@ksojecki/purpose-ui/styles/generic.css';\n@import './${name}.theme.css';`;
}

/** Saves the theme as this site's Custom palette, or removes it. */
function SiteActions({ config, valid }: { config: ThemeConfigInput; valid: boolean }) {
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
        size="sm"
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
          size="sm"
          type="button"
        >
          Remove custom theme
        </Button>
      )}
    </div>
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
    >
      {copied ? 'Link copied' : 'Share'}
    </Button>
  );
}

/** Downloads, file loading, site use and the CLI snippet in one menu. */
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
        <SiteActions config={config} valid={valid} />
        <pre className="docs-code overflow-x-auto text-xs">
          <code>{cliSnippet(config.name)}</code>
        </pre>
        <p className="text-sm">
          To switch themes at runtime, see{' '}
          <DocsLink href="/theming/#runtime-themes">Theming</DocsLink>.
        </p>
      </div>
    </Dropdown>
  );
}
