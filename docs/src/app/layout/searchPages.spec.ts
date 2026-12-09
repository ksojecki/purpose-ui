import type { ComponentPage, GuidePage } from '../content/manifest';
import { buildSearchIndex, searchPages, type SearchEntry } from './searchPages';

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
