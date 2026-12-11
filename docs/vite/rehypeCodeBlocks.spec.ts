// @vitest-environment node
import type { Element, Root } from 'hast';
import { rehypeCodeBlocks } from './rehypeCodeBlocks';

function fencedBlock(language: string, value: string): Element {
  return {
    type: 'element',
    tagName: 'pre',
    properties: {},
    children: [
      {
        type: 'element',
        tagName: 'code',
        properties: { className: [`language-${language}`] },
        children: [{ type: 'text', value }],
      },
    ],
  };
}

describe('rehypeCodeBlocks', () => {
  it('turns a fenced block into a pre with highlighted html, source and language', async () => {
    const pre = fencedBlock('sh', 'pnpm install\n');
    const tree: Root = { type: 'root', children: [pre] };

    await rehypeCodeBlocks()(tree);

    expect(pre.children).toEqual([]);
    expect(pre.properties.source).toBe('pnpm install');
    expect(pre.properties.language).toBe('sh');
    expect(String(pre.properties.html)).toContain('shiki');
  });
});
