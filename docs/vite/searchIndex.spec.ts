import { mdxToText } from './searchIndex';

const page = (body: string) =>
  `---\ntitle: Combobox\ndescription: A text input that suggests options.\ngroup: forms\n---\n\n${body}`;

describe('mdxToText', () => {
  it('keeps the frontmatter description and drops the other keys', () => {
    expect(mdxToText(page('Body.'))).toBe('A text input that suggests options. Body.');
  });

  it('removes code fences entirely', () => {
    const text = mdxToText(page('Before.\n\n```tsx\nconst secret = 1;\n```\n\nAfter.'));

    expect(text).toBe('A text input that suggests options. Before. After.');
  });

  it('removes JSX example tags and import or export lines', () => {
    const text = mdxToText(
      page(
        'import { Combobox } from \'@ksojecki/purpose-ui/forms\';\n\n<Example name="basic" />\n\nText here.',
      ),
    );

    expect(text).toBe('A text input that suggests options. Text here.');
  });

  it('keeps the text inside backticks', () => {
    expect(mdxToText(page('Use `Combobox` with `useShare`.'))).toContain(
      'Use Combobox with useShare.',
    );
  });

  it('strips headings, table pipes, emphasis and link targets', () => {
    const text = mdxToText(
      page(
        '## Props\n\n| Name | Type |\n| --- | --- |\n| *size* | _sm_ |\n\nSee [the guide](/theming/).',
      ),
    );

    expect(text).toBe('A text input that suggests options. Props Name Type size sm See the guide.');
  });

  it('keeps inline code verbatim, so a tag in backticks is text and a real tag is not', () => {
    const text = mdxToText(page('Wrap the body in `<fieldset>`.\n\n<Example name="x" />'));

    expect(text).toContain('<fieldset>');
    expect(text).not.toContain('Example');
  });

  it('keeps underscores inside identifiers', () => {
    expect(mdxToText(page('Set use_share once.'))).toContain('use_share');
  });
});
