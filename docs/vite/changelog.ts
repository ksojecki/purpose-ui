import { execFileSync } from 'node:child_process';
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
const UNRELEASED = ['## Unreleased', 'Merged into `main` and not released yet.'];
const PACKAGE_NAME = '@ksojecki/purpose-ui';
const REPOSITORY_URL = 'https://github.com/ksojecki/purpose-ui';
const DEFAULT_REPOSITORY_ROOT = resolve(import.meta.dirname, '../..');
const VERSION_HEADING = /^## (\d+\.\d+\.\d+)$/gm;

/** Release date of a version, as `YYYY-MM-DD`, or `undefined` when it is unknown. */
export type ReleaseDateLookup = (version: string) => string | undefined;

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

/** Date of the git tag `vX.Y.Z` (the tagged commit's date), or `undefined` when the tag is missing, e.g. in a shallow clone. */
export function gitReleaseDate(
  version: string,
  repositoryRoot: string = DEFAULT_REPOSITORY_ROOT,
): string | undefined {
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%as', `v${version}`], {
      cwd: repositoryRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return date === '' ? undefined : date;
  } catch {
    return undefined;
  }
}

/** Date, npm and GitHub links that sit under a released version's heading. */
export function releaseLinksLine(version: string, releaseDate: string | undefined): string {
  const npmLink = `[npm](https://www.npmjs.com/package/${PACKAGE_NAME}/v/${version})`;
  const gitHubLink = `[GitHub](${REPOSITORY_URL}/releases/tag/v${version})`;
  const links = `${npmLink} · ${gitHubLink}`;
  return releaseDate === undefined ? links : `Released ${releaseDate} · ${links}`;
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
 * Each version heading keeps its text, so anchors stay the same, and gets a release line under it.
 */
export function releasedMarkdown(
  changelog: string,
  releaseDate: ReleaseDateLookup = gitReleaseDate,
): string {
  return changelog
    .replace(/^# .*\n+/, '')
    .replaceAll(/^- [0-9a-f]{7,40}: /gm, '- ')
    .replaceAll(/^### (Major|Minor|Patch) Changes$/gm, (_, bump: string) => `### ${bump} changes`)
    .replaceAll(VERSION_HEADING, (heading, version: string) => {
      return `${heading}\n\n${releaseLinksLine(version, releaseDate(version))}`;
    });
}

export function changelogMarkdown(
  changelog: string,
  changesets: string[],
  releaseDate?: ReleaseDateLookup,
): string {
  return `${unreleasedMarkdown(changesets)}${releasedMarkdown(changelog, releaseDate)}`;
}

/** Serves {@link CHANGELOG_ID}: the pending changesets, then the library's released versions. */
export function changelogSource(repositoryRoot: string): Plugin {
  const releaseDate: ReleaseDateLookup = (version) => gitReleaseDate(version, repositoryRoot);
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
        releaseDate,
      );
    },
  };
}
