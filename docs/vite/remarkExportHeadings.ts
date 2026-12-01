import GithubSlugger from 'github-slugger';
import type { Heading, Root } from 'mdast';
import { toString } from 'mdast-util-to-string';
import { visit } from 'unist-util-visit';
import type { DocsHeading } from '../src/app/content/docsHeading';

/** Ids of every `h2` and `h3`, slugged in document order like `rehype-slug` so repeated text gets the same suffix. */
export function collectHeadings(tree: Root): DocsHeading[] {
  const slugger = new GithubSlugger();
  const headings: DocsHeading[] = [];
  visit(tree, 'heading', (node: Heading) => {
    const text = toString(node);
    const id = slugger.slug(text);
    if (node.depth === 2 || node.depth === 3) {
      headings.push({ depth: node.depth, id, text });
    }
  });
  return headings;
}

function literal(value: string | number) {
  return { type: 'Literal', value };
}

function headingExpression(heading: DocsHeading) {
  return {
    type: 'ObjectExpression',
    properties: Object.entries(heading).map(([key, value]) => ({
      type: 'Property',
      key: { type: 'Identifier', name: key },
      value: literal(value),
      kind: 'init',
      computed: false,
      method: false,
      shorthand: false,
    })),
  };
}

/** Remark plugin: adds `export const headings = [...]` to each MDX page for its contents list. */
export function remarkExportHeadings() {
  return (tree: Root) => {
    const headings = collectHeadings(tree);
    tree.children.unshift({
      type: 'mdxjsEsm',
      value: '',
      data: {
        estree: {
          type: 'Program',
          sourceType: 'module',
          body: [
            {
              type: 'ExportNamedDeclaration',
              specifiers: [],
              declaration: {
                type: 'VariableDeclaration',
                kind: 'const',
                declarations: [
                  {
                    type: 'VariableDeclarator',
                    id: { type: 'Identifier', name: 'headings' },
                    init: { type: 'ArrayExpression', elements: headings.map(headingExpression) },
                  },
                ],
              },
            },
          ],
        },
      },
    } as never);
  };
}
