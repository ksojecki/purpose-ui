import { useState, type ChangeEvent } from 'react';
import { Button } from '@ksojecki/purpose-ui/actions';
import { FileInput } from '@ksojecki/purpose-ui/forms';
import { Heading, Paragraph } from '@ksojecki/purpose-ui/typography';
import type { ThemeConfig } from '@ksojecki/purpose-ui/theme-generator';
import { download, readConfig, shareUrl } from '../lib/themeGeneratorConfig';

export interface ThemeExportProps {
  config: ThemeConfig;
  css: string;
  /** Replaces the whole setup with a loaded config. */
  onLoad: (config: ThemeConfig) => void;
  onLoadError: (message: string) => void;
}

function Usage({ name }: { name: string }) {
  return (
    <>
      <Heading level={3} size={4}>
        Build the CSS in your project
      </Heading>
      <pre className="overflow-x-auto rounded-box bg-base-300 p-4 text-sm">
        <code>{`npm install @ksojecki/purpose-ui\nnpx purpose-ui-theme build ${name}.theme.json -o src/${name}.theme.css`}</code>
      </pre>
      <Paragraph>Then load it in your stylesheet instead of a built-in palette:</Paragraph>
      <pre className="overflow-x-auto rounded-box bg-base-300 p-4 text-sm">
        <code>{`@import 'tailwindcss';\n@plugin 'daisyui' {\n  themes: false;\n}\n@import '@ksojecki/purpose-ui/theme.css';\n@import './${name}.theme.css';\n@source '../node_modules/@ksojecki/purpose-ui/dist';`}</code>
      </pre>
      <Paragraph className="text-sm">
        In CI,{' '}
        <code>
          npx purpose-ui-theme check {name}.theme.json -o src/{name}.theme.css
        </code>{' '}
        fails when the CSS is out of date.
      </Paragraph>
    </>
  );
}

/** Download, share and load the setup, and show how to build it with the CLI. */
export default function ThemeExport({ config, css, onLoad, onLoadError }: ThemeExportProps) {
  const [status, setStatus] = useState('');

  async function load(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    const result = readConfig(await file.text());
    if (result.config) {
      onLoad(result.config);
      setStatus(`Loaded ${file.name}.`);
    } else {
      onLoadError(`${file.name} was not loaded.\n${result.error}`);
    }
  }

  async function copyLink() {
    const url = shareUrl(config);
    window.history.replaceState(null, '', url);
    try {
      await navigator.clipboard.writeText(url);
      setStatus('Share link copied.');
    } catch {
      setStatus('The share link is in the address bar; copy it from there.');
    }
  }

  return (
    <section
      aria-labelledby="export-heading"
      className="flex flex-col gap-4 border-t border-(--paper-border) pt-8"
    >
      <Heading id="export-heading" level={2} size={3}>
        Keep your setup
      </Heading>
      <Paragraph>
        The setup is saved in this browser. Download the config to keep it in your repository, or
        copy a link that opens this page with it.
      </Paragraph>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() =>
            download(
              `${config.name}.theme.json`,
              `${JSON.stringify(config, null, 2)}\n`,
              'application/json',
            )
          }
          tone="primary"
        >
          Download {config.name}.theme.json
        </Button>
        <Button
          onClick={() => download(`${config.name}.theme.css`, css, 'text/css')}
          variant="outline"
        >
          Download {config.name}.theme.css
        </Button>
        <Button onClick={() => void copyLink()} variant="outline">
          Copy share link
        </Button>
      </div>
      <p aria-live="polite" className="min-h-5 text-sm text-(--ink-muted)">
        {status}
      </p>
      <FileInput
        accept="application/json,.json"
        label="Load a config file"
        onChange={(event) => void load(event)}
      />
      <Usage name={config.name} />
    </section>
  );
}
