import type { ComponentPage, GuidePage } from '../content/manifest';
import { buildSearchIndex, searchPages, withPageText, type SearchEntry } from './searchPages';

const entries: SearchEntry[] = [
  { groupLabel: 'Forms', path: '/components/combobox/', title: 'Combobox' },
  { groupLabel: 'Forms', path: '/components/search-input/', title: 'SearchInput' },
  { groupLabel: 'Guides', path: '/theming/', title: 'Theming' },
  { groupLabel: 'Navigation', path: '/components/menu/', title: 'Menu' },
];

const noProps = () => [];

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

  it('finds a word in the page text and flags the result as a text match', () => {
    const [result] = searchPages('useShare', [bodyPage]);

    expect(result?.title).toBe('Action hooks');
    expect(result?.matchedText).toBe(true);
  });

  it('flags title and group matches as not text matches', () => {
    const titled: SearchEntry = { groupLabel: 'Guides', path: '/a/', title: 'Share sheet' };
    const results = searchPages('share', [bodyPage, titled]);

    expect(results.map((result) => [result.title, result.matchedText])).toEqual([
      ['Share sheet', false],
      ['Action hooks', true],
    ]);
  });

  it('does not change the entries it was given', () => {
    const pages = [bodyPage];
    searchPages('useShare', pages);

    expect(pages[0]).not.toHaveProperty('matchedText');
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

  it('appends the page text after the prop names already in the entry', () => {
    const pageEntries: SearchEntry[] = [
      {
        groupLabel: 'Forms',
        path: '/components/combobox/',
        text: 'listLabel options',
        title: 'Combobox',
      },
    ];
    const merged = withPageText(pageEntries, [
      { path: '/components/combobox/', text: 'Choose one option.' },
    ]);

    expect(merged[0]?.text).toBe('listLabel options Choose one option.');
  });
});

describe('buildSearchIndex', () => {
  it('labels top-level pages as Docs, guides as Guides and components with their group title', () => {
    const index = buildSearchIndex(
      [
        { path: '/getting-started/', section: 'top', title: 'Get started' } as GuidePage,
        { path: '/theming/', section: 'guides', title: 'Theming' } as GuidePage,
      ],
      [
        {
          components: ['Combobox'],
          group: 'forms',
          path: '/components/combobox/',
          title: 'Combobox',
        } as ComponentPage,
      ],
      noProps,
    );

    expect(index).toEqual([
      { groupLabel: 'Docs', path: '/getting-started/', title: 'Get started' },
      { groupLabel: 'Guides', path: '/theming/', title: 'Theming' },
      { groupLabel: 'Forms', path: '/components/combobox/', text: '', title: 'Combobox' },
    ]);
  });

  it('puts the prop names of every component on a page into its text', () => {
    const propNames: Record<string, string[]> = {
      Combobox: ['listLabel', 'options'],
      ComboboxItem: ['value'],
    };
    const [page] = buildSearchIndex(
      [],
      [
        {
          components: ['Combobox', 'ComboboxItem'],
          group: 'forms',
          path: '/components/combobox/',
          title: 'Combobox',
        } as ComponentPage,
      ],
      (component) => propNames[component] ?? [],
    );

    expect(page?.text).toBe('listLabel options value');
  });

  it('finds a component page by one of its prop names as a text match', () => {
    const index = buildSearchIndex(
      [],
      [
        {
          components: ['Combobox'],
          group: 'forms',
          path: '/components/combobox/',
          title: 'Combobox',
        } as ComponentPage,
        {
          components: ['Menu'],
          group: 'navigation',
          path: '/components/menu/',
          title: 'Menu',
        } as ComponentPage,
      ],
      (component) => (component === 'Combobox' ? ['listLabel'] : []),
    );
    const [result] = searchPages('listLabel', index);

    expect(result?.title).toBe('Combobox');
    expect(result?.matchedText).toBe(true);
  });
});
