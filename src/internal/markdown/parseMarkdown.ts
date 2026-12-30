import { parseInline } from './parseInline';
import type { BlockNode, InlineNode, ListItemNode, TableAlign } from './types';

const HEADING_PATTERN = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const FENCE_PATTERN = /^(`{3,}|~{3,})\s*([^\s`~]*)\s*$/;
const RULE_PATTERN = /^(?:-\s*){3,}$|^(?:\*\s*){3,}$|^(?:_\s*){3,}$/;
const UNORDERED_ITEM_PATTERN = /^[-*+]\s+(.*)$/;
const ORDERED_ITEM_PATTERN = /^(\d+)\.\s+(.*)$/;
const TASK_PREFIX_PATTERN = /^\[( |x|X)\]\s+(.*)$/;
const TABLE_SEPARATOR_PATTERN = /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/;

interface BlockResult {
  block: BlockNode;
  nextIndex: number;
}

export function parseMarkdown(source: string): BlockNode[] {
  const normalized = source.replace(/\r\n?/g, '\n');
  return parseBlocks(normalized.split('\n'));
}

function parseBlocks(lines: string[]): BlockNode[] {
  const blocks: BlockNode[] = [];
  let lineIndex = 0;

  while (lineIndex < lines.length) {
    const trimmed = (lines[lineIndex] ?? '').trim();
    if (trimmed.length === 0) {
      lineIndex += 1;
      continue;
    }
    const result = consumeNextBlock(lines, lineIndex, trimmed);
    blocks.push(result.block);
    lineIndex = result.nextIndex;
  }

  return blocks;
}

function matchSingleLineBlock(trimmed: string, lineIndex: number): BlockResult | null {
  const headingMatch = HEADING_PATTERN.exec(trimmed);
  if (headingMatch !== null) {
    const hashes = headingMatch[1] ?? '#';
    const level = Math.min(6, Math.max(1, hashes.length)) as 1 | 2 | 3 | 4 | 5 | 6;
    return {
      block: { type: 'heading', level, children: parseInline(headingMatch[2] ?? '') },
      nextIndex: lineIndex + 1,
    };
  }
  if (RULE_PATTERN.test(trimmed)) {
    return { block: { type: 'rule' }, nextIndex: lineIndex + 1 };
  }
  return null;
}

function consumeNextBlock(lines: string[], lineIndex: number, trimmed: string): BlockResult {
  const fenceMatch = FENCE_PATTERN.exec(trimmed);
  if (fenceMatch !== null) {
    return consumeCodeBlock(lines, lineIndex, fenceMatch[1] ?? '```', fenceMatch[2] ?? '');
  }

  const singleLine = matchSingleLineBlock(trimmed, lineIndex);
  if (singleLine !== null) {
    return singleLine;
  }

  if (trimmed.startsWith('>')) {
    return consumeBlockquote(lines, lineIndex);
  }

  if (isTableStart(lines, lineIndex)) {
    return consumeTable(lines, lineIndex);
  }

  if (UNORDERED_ITEM_PATTERN.test(trimmed) || ORDERED_ITEM_PATTERN.test(trimmed)) {
    return consumeList(lines, lineIndex);
  }

  return consumeParagraph(lines, lineIndex);
}

function consumeCodeBlock(
  lines: string[],
  startIndex: number,
  fence: string,
  language: string,
): BlockResult {
  const fenceChar = fence[0] ?? '`';
  const minLength = fence.length;
  const codeLines: string[] = [];
  let cursor = startIndex + 1;

  while (cursor < lines.length) {
    const current = lines[cursor] ?? '';
    const trimmed = current.trim();
    if (isClosingFence(trimmed, fenceChar, minLength)) {
      cursor += 1;
      break;
    }
    codeLines.push(current);
    cursor += 1;
  }

  return {
    block: { type: 'codeBlock', language, code: codeLines.join('\n') },
    nextIndex: cursor,
  };
}

function isClosingFence(trimmed: string, fenceChar: string, minLength: number): boolean {
  if (trimmed.length < minLength || !trimmed.startsWith(fenceChar.repeat(minLength))) {
    return false;
  }
  return [...trimmed].every((character) => character === fenceChar);
}

function consumeBlockquote(lines: string[], startIndex: number): BlockResult {
  const innerLines: string[] = [];
  let cursor = startIndex;

  while (cursor < lines.length) {
    const trimmed = (lines[cursor] ?? '').trimStart();
    if (!trimmed.startsWith('>')) {
      break;
    }
    const stripped = trimmed.slice(1);
    innerLines.push(stripped.startsWith(' ') ? stripped.slice(1) : stripped);
    cursor += 1;
  }

  return {
    block: { type: 'blockquote', blocks: parseBlocks(innerLines) },
    nextIndex: cursor,
  };
}

function isTableStart(lines: string[], lineIndex: number): boolean {
  if (lineIndex + 1 >= lines.length) {
    return false;
  }
  const headerLine = (lines[lineIndex] ?? '').trim();
  const separatorLine = (lines[lineIndex + 1] ?? '').trim();
  return headerLine.includes('|') && TABLE_SEPARATOR_PATTERN.test(separatorLine);
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim();
  const withoutOuterPipes = trimmed.replace(/^\|/, '').replace(/\|$/, '');
  return withoutOuterPipes.split('|').map((cell) => cell.trim());
}

function parseAlignment(cell: string): TableAlign {
  const startsWithColon = cell.startsWith(':');
  const endsWithColon = cell.endsWith(':');
  if (startsWithColon && endsWithColon) {
    return 'center';
  }
  if (endsWithColon) {
    return 'right';
  }
  if (startsWithColon) {
    return 'left';
  }
  return null;
}

function consumeTable(lines: string[], startIndex: number): BlockResult {
  const headerCells = splitTableRow(lines[startIndex] ?? '');
  const separatorCells = splitTableRow(lines[startIndex + 1] ?? '');
  const alignments = headerCells.map((_, columnIndex) =>
    parseAlignment(separatorCells[columnIndex] ?? ''),
  );
  const headers = headerCells.map((cell) => parseInline(cell));
  const rows: InlineNode[][][] = [];
  let cursor = startIndex + 2;

  while (cursor < lines.length) {
    const current = (lines[cursor] ?? '').trim();
    if (current.length === 0 || !current.includes('|')) {
      break;
    }
    const rawCells = splitTableRow(current);
    rows.push(headerCells.map((_, columnIndex) => parseInline(rawCells[columnIndex] ?? '')));
    cursor += 1;
  }

  return {
    block: { type: 'table', alignments, headers, rows },
    nextIndex: cursor,
  };
}

function parseTaskItem(itemText: string): ListItemNode | null {
  const taskMatch = TASK_PREFIX_PATTERN.exec(itemText);
  if (taskMatch === null) {
    return null;
  }
  const marker = taskMatch[1] ?? ' ';
  return {
    checked: marker === 'x' || marker === 'X',
    children: parseInline(taskMatch[2] ?? ''),
  };
}

function parseListItem(trimmed: string, ordered: boolean): ListItemNode | null {
  const match = ordered ? ORDERED_ITEM_PATTERN.exec(trimmed) : UNORDERED_ITEM_PATTERN.exec(trimmed);
  if (match === null) {
    return null;
  }
  const itemText = ordered ? (match[2] ?? '') : (match[1] ?? '');
  const taskItem = ordered ? null : parseTaskItem(itemText);
  return taskItem ?? { children: parseInline(itemText) };
}

function measureIndent(line: string): number {
  let width = 0;
  for (const character of line) {
    if (character === ' ') {
      width += 1;
    } else if (character === '\t') {
      width += 2;
    } else {
      break;
    }
  }
  return width;
}

function isListLine(trimmed: string): boolean {
  return UNORDERED_ITEM_PATTERN.test(trimmed) || ORDERED_ITEM_PATTERN.test(trimmed);
}

function attachNestedList(lines: string[], cursor: number, items: ListItemNode[]): number | null {
  const parent = items[items.length - 1];
  const trimmed = (lines[cursor] ?? '').trim();
  if (parent === undefined || !isListLine(trimmed)) {
    return null;
  }
  const nested = consumeList(lines, cursor);
  if (nested.block.type === 'list') {
    parent.nestedLists = [...(parent.nestedLists ?? []), nested.block];
  }
  return nested.nextIndex;
}

function consumeListStep(
  lines: string[],
  cursor: number,
  baseIndent: number,
  ordered: boolean,
  items: ListItemNode[],
): number | null {
  const rawLine = lines[cursor] ?? '';
  const trimmed = rawLine.trim();
  const indent = measureIndent(rawLine);
  if (trimmed.length === 0 || indent < baseIndent) {
    return null;
  }
  if (indent > baseIndent) {
    return attachNestedList(lines, cursor, items);
  }
  const item = parseListItem(trimmed, ordered);
  if (item === null) {
    return null;
  }
  items.push(item);
  return cursor + 1;
}

function consumeList(lines: string[], startIndex: number): BlockResult {
  const firstLine = lines[startIndex] ?? '';
  const baseIndent = measureIndent(firstLine);
  const orderedMatch = ORDERED_ITEM_PATTERN.exec(firstLine.trim());
  const ordered = orderedMatch !== null;
  const start = ordered ? Number.parseInt(orderedMatch[1] ?? '1', 10) : 1;
  const items: ListItemNode[] = [];
  let cursor = startIndex;

  while (cursor < lines.length) {
    const nextCursor = consumeListStep(lines, cursor, baseIndent, ordered, items);
    if (nextCursor === null) {
      break;
    }
    cursor = nextCursor;
  }

  return {
    block: { type: 'list', ordered, start, items },
    nextIndex: cursor,
  };
}

function isBlockStarter(lines: string[], lineIndex: number): boolean {
  const trimmed = (lines[lineIndex] ?? '').trim();
  if (trimmed.length === 0) {
    return true;
  }
  return (
    FENCE_PATTERN.test(trimmed) ||
    HEADING_PATTERN.test(trimmed) ||
    RULE_PATTERN.test(trimmed) ||
    trimmed.startsWith('>') ||
    UNORDERED_ITEM_PATTERN.test(trimmed) ||
    ORDERED_ITEM_PATTERN.test(trimmed) ||
    isTableStart(lines, lineIndex)
  );
}

function joinParagraphLines(paragraphLines: string[]): string {
  return paragraphLines
    .map((line, index) => {
      const hasTrailingSpaces = / {2,}$/.test(line);
      const hasTrailingSlash = line.endsWith('\\');
      const isLast = index === paragraphLines.length - 1;
      const cleaned = hasTrailingSlash ? line.slice(0, -1).trim() : line.trim();
      if (isLast) {
        return cleaned;
      }
      return `${cleaned}${hasTrailingSpaces || hasTrailingSlash ? '\n' : ' '}`;
    })
    .join('');
}

function consumeParagraph(lines: string[], startIndex: number): BlockResult {
  const paragraphLines: string[] = [];
  let cursor = startIndex;

  while (cursor < lines.length) {
    if (cursor > startIndex && isBlockStarter(lines, cursor)) {
      break;
    }
    paragraphLines.push(lines[cursor] ?? '');
    cursor += 1;
  }

  return {
    block: { type: 'paragraph', children: parseInline(joinParagraphLines(paragraphLines)) },
    nextIndex: cursor,
  };
}
