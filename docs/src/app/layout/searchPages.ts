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
  /** Words around the match, set only when the match is in the page text. */
  snippet?: string;
}

/** Characters shown on each side of a body match. */
const SNIPPET_CONTEXT = 30;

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

/** Index entries with the text of their page merged in by path; the input is not changed. */
export function withPageText(
  entries: readonly SearchEntry[],
  index: readonly { path: string; text: string }[],
): SearchEntry[] {
  const textByPath = new Map(index.map((page) => [page.path, page.text]));
  return entries.map((entry) => ({ ...entry, text: textByPath.get(entry.path) ?? entry.text }));
}

/** The text around a match, cut at word boundaries, with an ellipsis where the text goes on. */
function snippetAround(text: string, matchStart: number, matchLength: number): string {
  const matchEnd = matchStart + matchLength;
  let start = Math.max(0, matchStart - SNIPPET_CONTEXT);
  let end = Math.min(text.length, matchEnd + SNIPPET_CONTEXT);
  if (start > 0) {
    const space = text.indexOf(' ', start);
    if (space !== -1 && space < matchStart) {
      start = space + 1;
    }
  }
  if (end < text.length) {
    const space = text.lastIndexOf(' ', end);
    if (space >= matchEnd) {
      end = space;
    }
  }
  const body = text.slice(start, end).trim();
  return `${start > 0 ? '…' : ''}${body}${end < text.length ? '…' : ''}`;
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

function resultFor(entry: SearchEntry, rank: number, needle: string): SearchResult {
  if (rank !== 3 || entry.text === undefined) {
    return entry;
  }
  const matchStart = entry.text.toLowerCase().indexOf(needle);
  return { ...entry, snippet: snippetAround(entry.text, matchStart, needle.length) };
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
    .map(({ entry, rank }) => resultFor(entry, rank, needle));
}
