import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

/** Import id of the generated changelog page, compiled by the MDX plugin like any `.md` file. */
export const CHANGELOG_ID = 'virtual:changelog.md';

type Bump = 'major' | 'minor' | 'patch';

const BUMPS: Bump[] = ['major', 'minor', 'patch'];
const SECTION_TITLES: Record<Bump, string> = {
  major: 'Major changes',
  minor: 'Minor changes',
  patch: 'Patch changes',
};
const LIBRARY_BUMP = /^\s*['"]?@ksojecki\/purpose-ui['"]?\s*:\s*(major|minor|patch)\s*$/m;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
const UNRELEASED = ['## Unreleased', 'Merged into `next` and not in a stable release yet.'];

interface PendingChange {
  bump: Bump;
  summary: string;
}

/** The library bump and summary of a `.changeset/*.md` file, or `undefined` when it skips the library. */
export function parseChangeset(source: string): PendingChange | undefined {
  const [, frontmatter = '', summary = ''] = FRONTMATTER.exec(source) ?? [];
  const bump = LIBRARY_BUMP.exec(frontmatter)?.[1] as Bump | undefined;
  return bump === undefined || summary.trim() === ''
    ? undefined
    : { bump, summary: summary.trim() };
}

function listItem(summary: string) {
  return `- ${summary.replaceAll('\n', '\n  ')}`;
}

/** `## Unreleased` from the pending changesets, grouped like a released version. */
export function unreleasedMarkdown(changesets: string[]): string {
  const changes = changesets.flatMap((source) => parseChangeset(source) ?? []);
  if (changes.length === 0) {
    return '';
  }
  const sections = BUMPS.flatMap((bump) => {
    const items = changes.filter((change) => change.bump === bump);
    return items.length === 0
      ? []
      : [`### ${SECTION_TITLES[bump]}`, ...items.map((item) => listItem(item.summary))];
  });
  return [...UNRELEASED, ...sections, ''].join('\n\n');
}

/**
 * The Changesets `CHANGELOG.md` without its package title, commit hashes and title-case section names.
 * The `next` release runs `changeset version --snapshot` first, which turns the pending changesets into
 * a prerelease entry, so that entry is shown as Unreleased.
 */
export function releasedMarkdown(changelog: string): string {
  return changelog
    .replace(/^# .*\n+/, '')
    .replace(/^## \d+\.\d+\.\d+-\S+$/m, UNRELEASED.join('\n\n'))
    .replaceAll(/^- [0-9a-f]{7,40}: /gm, '- ')
    .replaceAll(/^### (Major|Minor|Patch) Changes$/gm, (_, bump: string) => `### ${bump} changes`);
}

export function changelogMarkdown(changelog: string, changesets: string[]): string {
  return `${unreleasedMarkdown(changesets)}${releasedMarkdown(changelog)}`;
}

/** Serves {@link CHANGELOG_ID}: the pending changesets, then the library's released versions. */
export function changelogSource(repositoryRoot: string): Plugin {
  const changelogFile = resolve(repositoryRoot, 'CHANGELOG.md');
  const changesetDir = resolve(repositoryRoot, '.changeset');
  const pageFile = resolve(import.meta.dirname, '../src/generated/changelog.md');
  return {
    name: 'purpose-ui-changelog',
    enforce: 'pre',
    resolveId: (id) => (id === CHANGELOG_ID ? pageFile : undefined),
    load(id) {
      if (id !== pageFile) {
        return undefined;
      }
      const changesetFiles = readdirSync(changesetDir)
        .filter((name) => name.endsWith('.md') && name !== 'README.md')
        .map((name) => resolve(changesetDir, name));
      for (const file of [changelogFile, ...changesetFiles]) {
        this.addWatchFile(file);
      }
      return changelogMarkdown(
        readFileSync(changelogFile, 'utf8'),
        changesetFiles.map((file) => readFileSync(file, 'utf8')),
      );
    },
  };
}
