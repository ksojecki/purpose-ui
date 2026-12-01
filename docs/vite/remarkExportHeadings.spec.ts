import GithubSlugger from 'github-slugger';
import type { Root } from 'mdast';
import { collectHeadings } from './remarkExportHeadings';

function tree(headings: [depth: 1 | 2 | 3 | 4, text: string][]): Root {
  return {
    type: 'root',
    children: headings.map(([depth, text]) => ({
      type: 'heading',
      depth,
      children: [{ type: 'text', value: text }],
    })),
  };
}

describe('collectHeadings', () => {
  it('exports h2 and h3 only', () => {
    expect(
      collectHeadings(
        tree([
          [1, 'Title'],
          [2, 'Usage'],
          [3, 'Sizes'],
          [4, 'Note'],
        ]),
      ),
    ).toEqual([
      { depth: 2, id: 'usage', text: 'Usage' },
      { depth: 3, id: 'sizes', text: 'Sizes' },
    ]);
  });

  it('gives repeated headings the suffix rehype-slug renders, counting every level', () => {
    const headings: [1 | 2 | 3 | 4, string][] = [
      [1, 'Button'],
      [2, 'Button'],
      [3, 'Usage'],
      [2, 'Usage'],
    ];
    const rendered = new GithubSlugger();
    const renderedIds = headings.map(([, text]) => rendered.slug(text));

    expect(collectHeadings(tree(headings)).map((heading) => heading.id)).toEqual(
      renderedIds.slice(1),
    );
    expect(renderedIds).toEqual(['button', 'button-1', 'usage', 'usage-1']);
  });
});
