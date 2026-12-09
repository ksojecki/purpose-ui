import type { ComponentPage, GuidePage } from '../content/manifest';
import { buildSearchIndex, searchPages, withPageText, type SearchEntry } from './searchPages';

const entries: SearchEntry[] = [
  { groupLabel: 'Forms', path: '/components/combobox/', title: 'Combobox' },
  { groupLabel: 'Forms', path: '/components/search-input/', title: 'SearchInput' },
  { groupLabel: 'Guides', path: '/theming/', title: 'Theming' },
  { groupLabel: 'Navigation', path: '/components/menu/', title: 'Menu' },
];

describe('searchPages', () => {
  it('returns nothing for a blank query', () => {
    expect(searchPages('', entries)).toEqual([]);
    expect(searchPages('   ', entries)).toEqual([]);
  });

  it('matches titles case-insensitively, ignoring surrounding spaces', () => {
    expect(searchPages('  THEM ', entries).map((entry) => entry.title)).toEqual(['Theming']);
  });

  it('finds a title that contains the query in the middle', () => {
    expect(searchPages('box', entries).map((entry) => entry.title)).toEqual(['Combobox']);
    expect(searchPages('ar', entries).map((entry) => entry.title)).toEqual(['SearchInput']);
  });

  it('ranks a title start above a title that merely contains the query', () => {
    const titled: SearchEntry[] = [
      { groupLabel: 'Guides', path: '/a/', title: 'Overview form' },
      { groupLabel: 'Guides', path: '/b/', title: 'Form' },
    ];

    expect(searchPages('form', titled).map((entry) => entry.title)).toEqual([
      'Form',
      'Overview form',
    ]);
  });

  it('matches the group label after titles', () => {
    const titles = searchPages('navig', entries).map((entry) => entry.title);

    expect(titles).toEqual(['Menu']);
  });

  it('caps the number of results', () => {
    const many: SearchEntry[] = Array.from({ length: 12 }, (_, index) => ({
      groupLabel: 'Forms',
      path: `/components/item-${index}/`,
      title: `Item ${index}`,
    }));

    expect(searchPages('item', many)).toHaveLength(8);
    expect(searchPages('item', many, 3)).toHaveLength(3);
  });
});

describe('searchPages page text', () => {
  const bodyPage: SearchEntry = {
    groupLabel: 'Guides',
    path: '/actions/',
    text: 'Action hooks read the state. Call useShare with the page URL to open the sheet.',
    title: 'Action hooks',
  };

  it('finds a word in the page text and returns a snippet around it', () => {
    const [result] = searchPages('useShare', [bodyPage]);

    expect(result?.title).toBe('Action hooks');
    expect(result?.snippet).toBe(
      '…hooks read the state. Call useShare with the page URL to open the…',
    );
  });

  it('cuts the snippet at word boundaries with an ellipsis at each cut end', () => {
    const longText = `${'alpha '.repeat(20)}needle ${'omega '.repeat(20)}`.trim();
    const [result] = searchPages('needle', [{ ...bodyPage, text: longText }]);

    expect(result?.snippet?.startsWith('…alpha')).toBe(true);
    expect(result?.snippet?.endsWith('omega…')).toBe(true);
    expect(result?.snippet).toContain('needle');
  });

  it('ranks a title match before a text match', () => {
    const titled: SearchEntry = { groupLabel: 'Guides', path: '/a/', title: 'Share sheet' };
    const results = searchPages('share', [bodyPage, titled]);

    expect(results.map((result) => result.title)).toEqual(['Share sheet', 'Action hooks']);
    expect(results[0]?.snippet).toBeUndefined();
  });

  it('does not change the entries it was given', () => {
    const pages = [bodyPage];
    searchPages('useShare', pages);

    expect(pages[0]).not.toHaveProperty('snippet');
  });
});

describe('withPageText', () => {
  it('merges the text of each page by path without changing the input', () => {
    const pageEntries: SearchEntry[] = [
      { groupLabel: 'Guides', path: '/theming/', title: 'Theming' },
      { groupLabel: 'Forms', path: '/components/combobox/', title: 'Combobox' },
    ];
    const merged = withPageText(pageEntries, [{ path: '/theming/', text: 'Palette tokens.' }]);

    expect(merged[0]).toEqual({
      groupLabel: 'Guides',
      path: '/theming/',
      text: 'Palette tokens.',
      title: 'Theming',
    });
    expect(merged[1]?.text).toBeUndefined();
    expect(pageEntries[0]).not.toHaveProperty('text');
  });
});

describe('buildSearchIndex', () => {
  it('labels guides as Guides and components with their group title', () => {
    const index = buildSearchIndex(
      [{ path: '/theming/', title: 'Theming' } as GuidePage],
      [{ group: 'forms', path: '/components/combobox/', title: 'Combobox' } as ComponentPage],
    );

    expect(index).toEqual([
      { groupLabel: 'Guides', path: '/theming/', title: 'Theming' },
      { groupLabel: 'Forms', path: '/components/combobox/', title: 'Combobox' },
    ]);
  });
});
