import { describe, expect, it } from 'vitest';
import { importStatement, readImportFrontmatter } from './importSnippets.ts';

describe('importSnippets', () => {
  it('builds the import line from page frontmatter', () => {
    const frontmatter = readImportFrontmatter(
      '---\ntitle: X\ngroup: actions\ncomponents: [ButtonGroup, Button]\n---\nBody',
    );
    expect(frontmatter).toBeDefined();
    expect(importStatement(frontmatter!)).toBe(
      "import { ButtonGroup, Button } from '@ksojecki/purpose-ui/actions';",
    );
  });

  it('skips pages without a group', () => {
    expect(readImportFrontmatter('---\ntitle: X\n---\n')).toBeUndefined();
  });

  it('uses imports over components, for pages without props tables', () => {
    const mdx = '---\ngroup: actions\ncomponents: []\nimports: [useCopy, useShare]\n---\n';
    expect(readImportFrontmatter(mdx)).toEqual({
      components: ['useCopy', 'useShare'],
      group: 'actions',
    });
  });

  it('gives no import line for a page with no names', () => {
    expect(readImportFrontmatter('---\ngroup: actions\ncomponents: []\n---\n')).toBeUndefined();
  });
});
