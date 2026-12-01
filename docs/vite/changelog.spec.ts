import {
  changelogMarkdown,
  parseChangeset,
  releasedMarkdown,
  unreleasedMarkdown,
} from './changelog';

const changeset = (packages: string, summary: string) => `---\n${packages}\n---\n\n${summary}\n`;

describe('parseChangeset', () => {
  it('reads the library bump and summary', () => {
    expect(
      parseChangeset(
        changeset("'@ksojecki/purpose-ui': minor\n'@ksojecki/purpose-ui-docs': minor", 'Add X.'),
      ),
    ).toEqual({ bump: 'minor', summary: 'Add X.' });
  });

  it('skips changesets that only bump the docs', () => {
    expect(parseChangeset(changeset("'@ksojecki/purpose-ui-docs': patch", 'Docs.'))).toBe(
      undefined,
    );
  });
});

describe('unreleasedMarkdown', () => {
  it('groups pending changes by bump, minor before patch', () => {
    const markdown = unreleasedMarkdown([
      changeset('"@ksojecki/purpose-ui": patch', 'Fix Y.\nSecond line.'),
      changeset('"@ksojecki/purpose-ui": minor', 'Add X.'),
    ]);
    expect(markdown).toMatch(/^## Unreleased\n/);
    expect(markdown.indexOf('### Minor changes\n\n- Add X.')).toBeLessThan(
      markdown.indexOf('### Patch changes\n\n- Fix Y.\n  Second line.'),
    );
  });

  it('is empty without pending library changes', () => {
    expect(unreleasedMarkdown([])).toBe('');
  });
});

describe('releasedMarkdown', () => {
  it('drops the package title and commit hashes', () => {
    expect(
      releasedMarkdown(
        '# @ksojecki/purpose-ui\n\n## 0.4.0\n\n### Minor Changes\n\n- c7893ef: Add X.\n',
      ),
    ).toBe('## 0.4.0\n\n### Minor changes\n\n- Add X.\n');
  });
});

describe('releasedMarkdown with a snapshot entry', () => {
  it('shows the prerelease that `changeset version --snapshot` wrote as Unreleased', () => {
    const markdown = releasedMarkdown(
      '# @ksojecki/purpose-ui\n\n## 0.5.0-next.20261201225402\n\n### Patch Changes\n\n- 291a903: Fix Y.\n\n## 0.4.0\n',
    );
    expect(markdown).toMatch(/^## Unreleased\n\nMerged into `next`/);
    expect(markdown).not.toContain('0.5.0-next');
    expect(markdown).toContain('## 0.4.0');
  });
});

describe('changelogMarkdown', () => {
  it('puts unreleased changes above the released versions', () => {
    const markdown = changelogMarkdown('# @ksojecki/purpose-ui\n\n## 0.4.0\n', [
      changeset("'@ksojecki/purpose-ui': patch", 'Fix Y.'),
    ]);
    expect(markdown.indexOf('## Unreleased')).toBeLessThan(markdown.indexOf('## 0.4.0'));
  });
});
