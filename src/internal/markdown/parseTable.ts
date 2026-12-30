import { parseInline } from './parseInline';
import type { BlockNode, InlineNode, TableAlign } from './types';

const TABLE_SEPARATOR_PATTERN = /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/;

export function isTableStart(lines: string[], lineIndex: number): boolean {
  if (lineIndex + 1 >= lines.length) {
    return false;
  }
  const headerLine = (lines[lineIndex] ?? '').trim();
  const separatorLine = (lines[lineIndex + 1] ?? '').trim();
  return headerLine.includes('|') && TABLE_SEPARATOR_PATTERN.test(separatorLine);
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim();
  const start = trimmed.startsWith('|') ? 1 : 0;
  const hasTrailingPipe =
    trimmed.length > start &&
    trimmed[trimmed.length - 1] === '|' &&
    trimmed[trimmed.length - 2] !== '\\';
  const end = hasTrailingPipe ? trimmed.length - 1 : trimmed.length;
  const cells: string[] = [];
  let current = '';

  for (let index = start; index < end; index += 1) {
    const character = trimmed[index] ?? '';
    if (character === '\\' && trimmed[index + 1] === '|') {
      current += '|';
      index += 1;
      continue;
    }
    if (character === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += character;
  }

  cells.push(current.trim());
  return cells;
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

export function consumeTable(
  lines: string[],
  startIndex: number,
): { block: BlockNode; nextIndex: number } {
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
