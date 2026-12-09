import {
  changelogMarkdown,
  gitReleaseDate,
  parseChangeset,
  releaseLinksLine,
  releasedMarkdown,
  unreleasedMarkdown,
} from './changelog';

const changeset = (packages: string, summary: string) => `---\n${packages}\n---\n\n${summary}\n`;
const knownDates: Record<string, string> = { '0.4.0': '2026-11-02' };
const stubReleaseDate = (version: string) => knownDates[version];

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

describe('releaseLinksLine', () => {
  it('links npm and GitHub, with the date when known', () => {
    expect(releaseLinksLine('0.4.0', '2026-11-02')).toBe(
      'Released 2026-11-02 · [npm](https://www.npmjs.com/package/@ksojecki/purpose-ui/v/0.4.0) · [GitHub](https://github.com/ksojecki/purpose-ui/releases/tag/v0.4.0)',
    );
  });

  it('keeps the links without a date', () => {
    expect(releaseLinksLine('0.4.0', undefined)).toBe(
      '[npm](https://www.npmjs.com/package/@ksojecki/purpose-ui/v/0.4.0) · [GitHub](https://github.com/ksojecki/purpose-ui/releases/tag/v0.4.0)',
    );
  });
});

describe('gitReleaseDate', () => {
  it('is undefined for a tag that does not exist', () => {
    expect(gitReleaseDate('0.0.0-missing')).toBeUndefined();
  });
});

describe('releasedMarkdown', () => {
  it('drops the package title and commit hashes', () => {
    expect(
      releasedMarkdown(
        '# @ksojecki/purpose-ui\n\n## 0.4.0\n\n### Minor Changes\n\n- c7893ef: Add X.\n',
        stubReleaseDate,
      ),
    ).toBe(
      '## 0.4.0\n\nReleased 2026-11-02 · [npm](https://www.npmjs.com/package/@ksojecki/purpose-ui/v/0.4.0) · [GitHub](https://github.com/ksojecki/purpose-ui/releases/tag/v0.4.0)\n\n### Minor changes\n\n- Add X.\n',
    );
  });

  it('keeps the heading text and adds the links without a date', () => {
    const markdown = releasedMarkdown(
      '## 0.5.0\n\n### Patch Changes\n\n- Fix Y.\n',
      () => undefined,
    );
    expect(markdown).toMatch(/^## 0\.5\.0\n\n\[npm\]/);
    expect(markdown).not.toContain('Released');
  });
});

describe('changelogMarkdown', () => {
  it('puts unreleased changes above the released versions', () => {
    const markdown = changelogMarkdown(
      '# @ksojecki/purpose-ui\n\n## 0.4.0\n',
      [changeset("'@ksojecki/purpose-ui': patch", 'Fix Y.')],
      stubReleaseDate,
    );
    expect(markdown.indexOf('## Unreleased')).toBeLessThan(markdown.indexOf('## 0.4.0'));
  });
});
