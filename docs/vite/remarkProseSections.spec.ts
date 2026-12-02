import type { Root, RootContent } from 'mdast';
import { remarkProseSections } from './remarkProseSections';

function paragraph(value: string): RootContent {
  return { type: 'paragraph', children: [{ type: 'text', value }] };
}

function element(name: string): RootContent {
  return { type: 'mdxJsxFlowElement', name, attributes: [], children: [] };
}

function shape(nodes: RootContent[]): unknown[] {
  return nodes.map((node) => {
    if (node.type === 'mdxJsxFlowElement') {
      return node.name === 'ProseSection' ? shape(node.children) : node.name;
    }
    return node.type === 'paragraph' && node.children[0].type === 'text'
      ? node.children[0].value
      : node.type;
  });
}

function transform(children: RootContent[]) {
  const tree: Root = { type: 'root', children };
  remarkProseSections()(tree);
  return shape(tree.children);
}

describe('remarkProseSections', () => {
  it('wraps the text between examples in sections and leaves examples outside them', () => {
    expect(
      transform([
        paragraph('Intro'),
        paragraph('Usage'),
        element('Example'),
        element('ThemeGenerator'),
        paragraph('Notes'),
      ]),
    ).toEqual([['Intro', 'Usage'], 'Example', 'ThemeGenerator', ['Notes']]);
  });

  it('keeps exports and frontmatter outside the sections', () => {
    expect(
      transform([
        { type: 'yaml', value: 'title: Page' },
        paragraph('Text'),
        { type: 'mdxjsEsm', value: 'export const a = 1;' },
      ]),
    ).toEqual(['yaml', 'mdxjsEsm', ['Text']]);
  });

  it('treats other JSX elements as page text', () => {
    expect(transform([element('Callout'), paragraph('Text')])).toEqual([['Callout', 'Text']]);
  });
});
