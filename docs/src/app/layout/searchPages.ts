import { GROUPS } from '../content/groups';
import type { ComponentPage, GuidePage } from '../content/manifest';

/** Most matches the header search lists. */
export const MAX_SEARCH_RESULTS = 8;

export interface SearchEntry {
  path: string;
  title: string;
  /** Secondary text: the component group, or "Guides" for guide pages. */
  groupLabel: string;
  /** Plain text of the page body, from the `virtual:search-index` module; empty until it loads. */
  text?: string;
}

export interface SearchResult extends SearchEntry {
  /** True when only the page text matched, so the row belongs under the "Page text" heading. */
  matchedText: boolean;
}

const GROUP_LABELS = new Map<string, string>(GROUPS.map((group) => [group.id, group.label]));

/**
 * Guides first, then component pages, in the order the manifest gives them. A component page's
 * text starts with the prop names of its components, which live outside the MDX body.
 */
export function buildSearchIndex(
  guides: readonly GuidePage[],
  components: readonly ComponentPage[],
  propNamesOf: (component: string) => string[],
): SearchEntry[] {
  return [
    ...guides.map((page) => ({
      groupLabel: page.section === 'top' ? 'Docs' : 'Guides',
      path: page.path,
      title: page.title,
    })),
    ...components.map((page) => ({
      groupLabel: GROUP_LABELS.get(page.group) ?? page.group,
      path: page.path,
      text: page.components.flatMap(propNamesOf).join(' '),
      title: page.title,
    })),
  ];
}

/** Index entries with the text of their page appended by path; the input is not changed. */
export function withPageText(
  entries: readonly SearchEntry[],
  index: readonly { path: string; text: string }[],
): SearchEntry[] {
  const textByPath = new Map(index.map((page) => [page.path, page.text]));
  return entries.map((entry) => {
    const pageText = textByPath.get(entry.path);
    if (pageText === undefined) {
      return entry;
    }
    return { ...entry, text: `${entry.text ?? ''} ${pageText}`.trim() };
  });
}

/**
 * 0 when the title starts with the query, 1 when it contains it, 2 when only the group label does,
 * 3 when only the page text does.
 */
function rankEntry(entry: SearchEntry, needle: string): number | undefined {
  const title = entry.title.toLowerCase();
  if (title.startsWith(needle)) {
    return 0;
  }
  if (title.includes(needle)) {
    return 1;
  }
  if (entry.groupLabel.toLowerCase().includes(needle)) {
    return 2;
  }
  if (entry.text?.toLowerCase().includes(needle)) {
    return 3;
  }
  return undefined;
}

/** Case-insensitive matches for `query`, best rank first; an empty query matches nothing. */
export function searchPages(
  query: string,
  entries: readonly SearchEntry[],
  limit = MAX_SEARCH_RESULTS,
): SearchResult[] {
  const needle = query.trim().toLowerCase();
  if (needle === '') {
    return [];
  }
  return entries
    .flatMap((entry) => {
      const rank = rankEntry(entry, needle);
      return rank === undefined ? [] : [{ entry, rank }];
    })
    .toSorted((first, second) => first.rank - second.rank)
    .slice(0, limit)
    .map(({ entry, rank }) => ({ ...entry, matchedText: rank === 3 }));
}
