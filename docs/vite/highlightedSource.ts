import { readFile } from 'node:fs/promises';
import { codeToHtml } from 'shiki';
import type { Plugin } from 'vite';

const QUERY = '?highlighted';

/** `import code from './file.tsx?highlighted'` gives `{ html, source }`: the file highlighted at build time, and its trimmed text. */
export function highlightedSource(): Plugin {
  return {
    name: 'ui-docs-highlighted-source',
    enforce: 'pre',
    async load(id) {
      if (!id.endsWith(QUERY)) {
        return null;
      }
      const file = id.slice(0, -QUERY.length);
      this.addWatchFile(file);
      const source = (await readFile(file, 'utf8')).trim();
      const html = await codeToHtml(source, {
        lang: 'tsx',
        themes: { light: 'github-light', dark: 'github-dark' },
        defaultColor: false,
      });
      return `export const html = ${JSON.stringify(html)};\nexport const source = ${JSON.stringify(source)};`;
    },
  };
}
