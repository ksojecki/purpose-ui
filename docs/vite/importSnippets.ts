import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { highlightCode } from './highlightCode.ts';

const VIRTUAL_ID = 'virtual:import-snippets';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

interface ImportFrontmatter {
  components: string[];
  group: string;
}

function namesOf(list: string | undefined) {
  return (list ?? '')
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
}

/**
 * Names for the page's import line: `imports` when the page sets it, such as hooks that have no props table,
 * otherwise `components`. A page with no names gets no import line.
 */
export function readImportFrontmatter(mdx: string): ImportFrontmatter | undefined {
  const imports = /^imports:\s*\[(.*)\]\s*$/m.exec(mdx)?.[1];
  const components = /^components:\s*\[(.*)\]\s*$/m.exec(mdx)?.[1];
  const group = /^group:\s*(\S+)\s*$/m.exec(mdx)?.[1];
  const names = namesOf(imports ?? components);
  if (names.length === 0 || group === undefined) {
    return undefined;
  }
  return { components: names, group };
}

export function importStatement({ components, group }: ImportFrontmatter) {
  return `import { ${components.join(', ')} } from '@ksojecki/purpose-ui/${group}';`;
}

/** `virtual:import-snippets` maps each component page id to its highlighted import line, built from the page frontmatter. */
export function importSnippets(contentRoot: string): Plugin {
  const componentsDir = join(contentRoot, 'components');
  return {
    name: 'ui-docs-import-snippets',
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null;
    },
    async load(id) {
      if (id !== RESOLVED_ID) {
        return null;
      }
      const files = (await readdir(componentsDir)).filter((file) => file.endsWith('.mdx'));
      const pairs = await Promise.all(
        files.map(async (file) => {
          const path = join(componentsDir, file);
          this.addWatchFile(path);
          const frontmatter = readImportFrontmatter(await readFile(path, 'utf8'));
          if (frontmatter === undefined) {
            return undefined;
          }
          const source = importStatement(frontmatter);
          const html = await highlightCode(source, 'tsx');
          return [file.slice(0, -'.mdx'.length), { html, source }] as const;
        }),
      );
      const entries = Object.fromEntries(pairs.filter((pair) => pair !== undefined));
      return `export default ${JSON.stringify(entries)};`;
    },
  };
}
