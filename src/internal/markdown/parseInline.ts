import type { InlineNode } from './types';

const ESCAPABLE_PUNCTUATION = new Set([
  '\\',
  '`',
  '*',
  '_',
  '{',
  '}',
  '[',
  ']',
  '(',
  ')',
  '#',
  '+',
  '-',
  '.',
  '!',
  '|',
  '~',
  '>',
]);

interface InlineMatch {
  node: InlineNode;
  nextIndex: number;
}

export function mergeAdjacentText(nodes: InlineNode[]): InlineNode[] {
  const merged: InlineNode[] = [];
  for (const node of nodes) {
    const previous = merged[merged.length - 1];
    if (node.type === 'text' && previous?.type === 'text') {
      previous.value += node.value;
    } else {
      merged.push(node);
    }
  }
  return merged;
}

export function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let textBuffer = '';
  let index = 0;

  while (index < text.length) {
    const escaped = matchEscapedChar(text, index);
    if (escaped !== null) {
      textBuffer += escaped.character;
      index = escaped.nextIndex;
      continue;
    }

    const token = matchInlineToken(text, index);
    if (token !== null) {
      if (textBuffer.length > 0) {
        nodes.push({ type: 'text', value: textBuffer });
        textBuffer = '';
      }
      nodes.push(token.node);
      index = token.nextIndex;
      continue;
    }

    textBuffer += text[index] ?? '';
    index += 1;
  }

  if (textBuffer.length > 0) {
    nodes.push({ type: 'text', value: textBuffer });
  }
  return mergeAdjacentText(nodes);
}

function matchEscapedChar(
  text: string,
  index: number,
): { character: string; nextIndex: number } | null {
  if (text[index] !== '\\' || index + 1 >= text.length) {
    return null;
  }
  const nextChar = text[index + 1] ?? '';
  if (!ESCAPABLE_PUNCTUATION.has(nextChar)) {
    return null;
  }
  return { character: nextChar, nextIndex: index + 2 };
}

function matchInlineToken(text: string, index: number): InlineMatch | null {
  const current = text[index] ?? '';
  if (current === '\n') {
    return { node: { type: 'break' }, nextIndex: index + 1 };
  }
  if (current === '`') {
    return matchInlineCode(text, index);
  }
  if (current === '[') {
    return matchLink(text, index);
  }
  if (text.startsWith('**', index) || text.startsWith('__', index)) {
    return matchDelimited(text, index, text.slice(index, index + 2), 'strong');
  }
  if (text.startsWith('~~', index)) {
    return matchDelimited(text, index, '~~', 'strikethrough');
  }
  if (current === '*' || current === '_') {
    return matchSingleEmphasis(text, index, current);
  }
  return null;
}

function matchInlineCode(text: string, startIndex: number): InlineMatch | null {
  let tickEnd = startIndex;
  while (tickEnd < text.length && text[tickEnd] === '`') {
    tickEnd += 1;
  }
  const delimiter = text.slice(startIndex, tickEnd);
  const closing = text.indexOf(delimiter, tickEnd);
  if (closing === -1) {
    return null;
  }
  return {
    node: { type: 'code', value: text.slice(tickEnd, closing) },
    nextIndex: closing + delimiter.length,
  };
}

function matchDelimited(
  text: string,
  startIndex: number,
  delimiter: string,
  type: 'strong' | 'strikethrough',
): InlineMatch | null {
  const contentStart = startIndex + delimiter.length;
  const closing = findClosingDelimiter(text, contentStart, delimiter);
  if (closing === -1) {
    return null;
  }
  return {
    node: { type, children: parseInline(text.slice(contentStart, closing)) },
    nextIndex: closing + delimiter.length,
  };
}

function matchSingleEmphasis(
  text: string,
  startIndex: number,
  delimiter: string,
): InlineMatch | null {
  const closing = findClosingSingleDelimiter(text, startIndex + 1, delimiter);
  if (closing === -1) {
    return null;
  }
  return {
    node: { type: 'emphasis', children: parseInline(text.slice(startIndex + 1, closing)) },
    nextIndex: closing + 1,
  };
}

function findBalancedEnd(
  text: string,
  startIndex: number,
  openChar: string,
  closeChar: string,
): number {
  let depth = 0;
  for (let cursor = startIndex; cursor < text.length; cursor += 1) {
    const character = text[cursor];
    if (character === '\\') {
      cursor += 1;
      continue;
    }
    if (character === openChar) {
      depth += 1;
    } else if (character === closeChar) {
      depth -= 1;
      if (depth === 0) {
        return cursor;
      }
    }
  }
  return -1;
}

function matchLink(text: string, startIndex: number): InlineMatch | null {
  const labelEnd = findBalancedEnd(text, startIndex, '[', ']');
  if (labelEnd === -1 || text[labelEnd + 1] !== '(') {
    return null;
  }
  const urlEnd = findBalancedEnd(text, labelEnd + 1, '(', ')');
  if (urlEnd === -1) {
    return null;
  }
  const label = text.slice(startIndex + 1, labelEnd);
  const rawDestination = text.slice(labelEnd + 2, urlEnd).trim();
  return {
    node: {
      type: 'link',
      href: extractHref(rawDestination),
      children: parseInline(label),
    },
    nextIndex: urlEnd + 1,
  };
}

function extractHref(destination: string): string {
  if (destination.startsWith('<')) {
    const closing = destination.indexOf('>');
    if (closing !== -1) {
      return destination.slice(1, closing).trim();
    }
  }
  const spaceIndex = destination.search(/\s/);
  return spaceIndex === -1 ? destination : destination.slice(0, spaceIndex);
}

function findClosingDelimiter(text: string, fromIndex: number, delimiter: string): number {
  let cursor = fromIndex;
  while (cursor < text.length) {
    if (text[cursor] === '\\') {
      cursor += 2;
      continue;
    }
    if (text.startsWith(delimiter, cursor) && cursor > fromIndex) {
      return cursor;
    }
    cursor += 1;
  }
  return -1;
}

function findClosingSingleDelimiter(text: string, fromIndex: number, delimiter: string): number {
  let cursor = fromIndex;
  while (cursor < text.length) {
    if (text[cursor] === '\\') {
      cursor += 2;
      continue;
    }
    if (text[cursor] === delimiter && text[cursor + 1] !== delimiter && cursor > fromIndex) {
      return cursor;
    }
    cursor += 1;
  }
  return -1;
}
