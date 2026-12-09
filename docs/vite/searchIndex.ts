import { readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { Plugin } from 'vite';

/** Import id of the header search index: the path and plain text of every guide and component page. */
export const SEARCH_INDEX_ID = 'virtual:search-index';

const RESOLVED_ID = `\0${SEARCH_INDEX_ID}`;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
const DESCRIPTION_LINE = /^description:\s*(.*)$/m;
const CODE_FENCE = /^[ \t]*```[\s\S]*?^[ \t]*```[ \t]*$/gm;
/** Splits on inline code spans; the capture keeps them in the output, at odd indexes. */
const INLINE_CODE = /(`[^`\n]+`)/;
const IMPORT_OR_EXPORT_LINE = /^(import|export)\s.*$/gm;
const JSX_TAG = /<\/?[A-Za-z][^>]*>/g;
const HEADING_MARK = /^#{1,6}\s+/gm;
const TABLE_SEPARATOR_ROW = /^[ \t]*\|?[ \t]*:?-{3,}:?[ \t]*(\|[ \t]*:?-{3,}:?[ \t]*)*\|?[ \t]*$/gm;
const LIST_MARK = /^[ \t]*(?:[*+-]|\d+\.)\s+/gm;
const BLOCKQUOTE_MARK = /^>\s?/gm;
const LINK = /!?\[([^\]]*)\]\([^)]*\)/g;
const EMPHASIS = /(?<!\w)(\*{1,3}|_{1,3})(?=\S)(.+?)(?<=\S)\1(?!\w)/g;

/** The frontmatter `description` value, without surrounding quotes. */
function descriptionOf(frontmatter: string) {
  const value = DESCRIPTION_LINE.exec(frontmatter)?.[1]?.trim() ?? '';
  return value.replace(/^(['"])(.*)\1$/, '$2');
}

/** Markup removal for prose: JSX tags, headings, tables, lists, links and emphasis. */
function stripMarkup(markup: string): string {
  return markup
    .replaceAll(IMPORT_OR_EXPORT_LINE, '')
    .replaceAll(JSX_TAG, '')
    .replaceAll(HEADING_MARK, '')
    .replaceAll(TABLE_SEPARATOR_ROW, '')
    .replaceAll('|', ' ')
    .replaceAll(LIST_MARK, '')
    .replaceAll(BLOCKQUOTE_MARK, '')
    .replaceAll(LINK, '$1')
    .replaceAll(EMPHASIS, '$2')
    .replaceAll('`', '');
}

/** Plain text of an MDX page for search: the description, then the body without code or markup. */
export function mdxToText(source: string): string {
  const frontmatterMatch = FRONTMATTER.exec(source);
  const frontmatter = frontmatterMatch?.[1] ?? '';
  const body = frontmatterMatch === null ? source : source.slice(frontmatterMatch[0].length);
  const description = descriptionOf(frontmatter);
  // Inline code keeps its text as written, so `<fieldset>` stays searchable and is not read as a tag.
  const plain = body
    .replaceAll(CODE_FENCE, '')
    .split(INLINE_CODE)
    .map((part, index) => (index % 2 === 1 ? part.slice(1, -1) : stripMarkup(part)))
    .join('');
  return `${description} ${plain}`.replaceAll(/\s+/g, ' ').trim();
}

/** Page path of a guide file id, as `manifest.ts` builds it. */
function guidePathOf(id: string) {
  return id === 'overview' ? '/' : `/${id}/`;
}

/** Serves {@link SEARCH_INDEX_ID}: one `{ path, text }` entry per guide and component page. */
export function searchIndexSource(contentDir: string): Plugin {
  const guideDir = resolve(contentDir, 'guides');
  const componentDir = resolve(contentDir, 'components');
  return {
    name: 'purpose-ui-search-index',
    resolveId: (id) => (id === SEARCH_INDEX_ID ? RESOLVED_ID : undefined),
    // Vite does not reload the virtual module for new or removed pages, so drop it from the cache.
    configureServer(server) {
      const invalidate = (file: string) => {
        if (!file.endsWith('.mdx')) {
          return;
        }
        const folder = dirname(file);
        if (folder !== guideDir && folder !== componentDir) {
          return;
        }
        const searchModule = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (searchModule) {
          server.moduleGraph.invalidateModule(searchModule);
        }
      };
      server.watcher.on('add', invalidate);
      server.watcher.on('unlink', invalidate);
    },
    load(id) {
      if (id !== RESOLVED_ID) {
        return undefined;
      }
      const guideFiles = readdirSync(guideDir)
        .filter((name) => name.endsWith('.mdx'))
        .toSorted()
        .map((name) => ({
          file: resolve(guideDir, name),
          path: guidePathOf(name.slice(0, -'.mdx'.length)),
        }));
      const componentFiles = readdirSync(componentDir)
        .filter((name) => name.endsWith('.mdx'))
        .toSorted()
        .map((name) => ({
          file: resolve(componentDir, name),
          path: `/components/${name.slice(0, -'.mdx'.length)}/`,
        }));
      const entries = [...guideFiles, ...componentFiles].map(({ file, path }) => {
        this.addWatchFile(file);
        return { path, text: mdxToText(readFileSync(file, 'utf8')) };
      });
      return `export default ${JSON.stringify(entries)}`;
    },
  };
}
