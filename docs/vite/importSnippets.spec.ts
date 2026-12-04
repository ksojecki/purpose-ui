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
});
