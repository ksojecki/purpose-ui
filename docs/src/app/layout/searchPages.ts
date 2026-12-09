import { GROUPS } from '../content/groups';
import type { ComponentPage, GuidePage } from '../content/manifest';

/** Most matches the header search lists. */
export const MAX_SEARCH_RESULTS = 8;

export interface SearchEntry {
  path: string;
  title: string;
  /** Secondary text: the component group, or "Guides" for guide pages. */
  groupLabel: string;
}

const GROUP_LABELS = new Map<string, string>(GROUPS.map((group) => [group.id, group.label]));

/** Guides first, then component pages, in the order the manifest gives them. */
export function buildSearchIndex(
  guides: readonly GuidePage[],
  components: readonly ComponentPage[],
): SearchEntry[] {
  return [
    ...guides.map((page) => ({ groupLabel: 'Guides', path: page.path, title: page.title })),
    ...components.map((page) => ({
      groupLabel: GROUP_LABELS.get(page.group) ?? page.group,
      path: page.path,
      title: page.title,
    })),
  ];
}

/** 0 when the title starts with the query, 1 when it contains it, 2 when only the group label does. */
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
  return undefined;
}

/** Case-insensitive matches for `query`, best rank first; an empty query matches nothing. */
export function searchPages(
  query: string,
  entries: readonly SearchEntry[],
  limit = MAX_SEARCH_RESULTS,
): SearchEntry[] {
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
    .map(({ entry }) => entry);
}
