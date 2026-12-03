import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';
import { highlightCode } from './highlightCode.ts';

const LANGUAGE_PREFIX = 'language-';

function languageOf(code: Element) {
  const classNames = code.properties.className;
  if (!Array.isArray(classNames)) {
    return 'text';
  }
  const match = classNames.find(
    (name) => typeof name === 'string' && name.startsWith(LANGUAGE_PREFIX),
  );
  return typeof match === 'string' ? match.slice(LANGUAGE_PREFIX.length) : 'text';
}

function textOf(code: Element) {
  return code.children.map((child) => (child.type === 'text' ? child.value : '')).join('');
}

function codeChild(pre: Element) {
  const [child] = pre.children;
  if (pre.children.length !== 1 || child.type !== 'element' || child.tagName !== 'code') {
    return undefined;
  }
  return child;
}

/**
 * Rehype plugin: replaces each fenced code block with a `pre` that carries `html` (highlighted at
 * build time), `source` and `language` as props, which the `pre` mapping in `MdxBody` hands to `CodeBlock`.
 */
export function rehypeCodeBlocks() {
  return async (tree: Root) => {
    const blocks: { pre: Element; code: Element }[] = [];
    visit(tree, 'element', (node) => {
      const code = node.tagName === 'pre' ? codeChild(node) : undefined;
      if (code !== undefined) {
        blocks.push({ pre: node, code });
      }
    });
    await Promise.all(
      blocks.map(async ({ pre, code }) => {
        const source = textOf(code).replace(/\n$/, '');
        const language = languageOf(code);
        pre.properties = { html: await highlightCode(source, language), source, language };
        pre.children = [];
      }),
    );
  };
}
