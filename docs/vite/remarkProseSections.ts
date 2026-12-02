import type { Root, RootContent } from 'mdast';

/** Components that render full width with their own styles, outside the reading column. */
const STANDALONE = new Set(['Example', 'ThemeGenerator']);

function isStandalone(node: RootContent) {
  return node.type === 'mdxJsxFlowElement' && node.name !== null && STANDALONE.has(node.name);
}

function isContent(node: RootContent) {
  return node.type !== 'mdxjsEsm' && node.type !== 'yaml';
}

function proseSection(children: RootContent[]): RootContent {
  return { type: 'mdxJsxFlowElement', name: 'ProseSection', attributes: [], children } as never;
}

/**
 * Remark plugin: wraps each run of page content between examples in a `ProseSection`, so prose
 * styles such as list bullets never reach an example's preview.
 */
export function remarkProseSections() {
  return (tree: Root) => {
    const sections: RootContent[] = [];
    let run: RootContent[] = [];
    for (const node of tree.children.filter(isContent)) {
      if (isStandalone(node)) {
        if (run.length > 0) {
          sections.push(proseSection(run));
          run = [];
        }
        sections.push(node);
      } else {
        run.push(node);
      }
    }
    if (run.length > 0) {
      sections.push(proseSection(run));
    }
    tree.children = [...tree.children.filter((node) => !isContent(node)), ...sections];
  };
}
