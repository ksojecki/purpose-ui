export type MarkdownFormatAction =
  | 'heading'
  | 'bold'
  | 'italic'
  | 'link'
  | 'inlineCode'
  | 'codeBlock'
  | 'bulletList'
  | 'numberedList'
  | 'blockquote';

export interface FormatEdit {
  nextValue: string;
  replaceStart: number;
  replaceEnd: number;
  insertedText: string;
  selectionStart: number;
  selectionEnd: number;
}

export function applyMarkdownFormat(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  action: MarkdownFormatAction,
): FormatEdit {
  const start = Math.max(0, Math.min(selectionStart, value.length));
  const end = Math.max(start, Math.min(selectionEnd, value.length));

  switch (action) {
    case 'bold':
      return wrapInline(value, start, end, '**', '**', 'bold text');
    case 'italic':
      return wrapInline(value, start, end, '*', '*', 'italic text');
    case 'inlineCode':
      return wrapInline(value, start, end, '`', '`', 'code');
    case 'link':
      return formatLink(value, start, end);
    case 'codeBlock':
      return formatCodeBlock(value, start, end);
    case 'heading':
      return prefixLines(value, start, end, () => '## ', 'Heading');
    case 'bulletList':
      return prefixLines(value, start, end, () => '- ', 'List item');
    case 'numberedList':
      return prefixLines(value, start, end, (lineNumber) => `${lineNumber + 1}. `, 'List item');
    case 'blockquote':
      return prefixLines(value, start, end, () => '> ', 'Quote');
  }
}

function wrapInline(
  value: string,
  start: number,
  end: number,
  before: string,
  after: string,
  placeholder: string,
): FormatEdit {
  const selected = value.slice(start, end);
  const content = selected.length > 0 ? selected : placeholder;
  const insertedText = `${before}${content}${after}`;
  const nextValue = `${value.slice(0, start)}${insertedText}${value.slice(end)}`;
  const innerStart = start + before.length;

  return {
    nextValue,
    replaceStart: start,
    replaceEnd: end,
    insertedText,
    selectionStart: innerStart,
    selectionEnd: innerStart + content.length,
  };
}

function formatLink(value: string, start: number, end: number): FormatEdit {
  const selected = value.slice(start, end);
  const urlPlaceholder = 'https://';

  if (selected.length > 0) {
    const insertedText = `[${selected}](${urlPlaceholder})`;
    const urlStart = start + selected.length + 3;
    return {
      nextValue: `${value.slice(0, start)}${insertedText}${value.slice(end)}`,
      replaceStart: start,
      replaceEnd: end,
      insertedText,
      selectionStart: urlStart,
      selectionEnd: urlStart + urlPlaceholder.length,
    };
  }

  const labelPlaceholder = 'link text';
  const insertedText = `[${labelPlaceholder}](${urlPlaceholder})`;
  const labelStart = start + 1;
  return {
    nextValue: `${value.slice(0, start)}${insertedText}${value.slice(end)}`,
    replaceStart: start,
    replaceEnd: end,
    insertedText,
    selectionStart: labelStart,
    selectionEnd: labelStart + labelPlaceholder.length,
  };
}

function formatCodeBlock(value: string, start: number, end: number): FormatEdit {
  const selected = value.slice(start, end);
  const content = selected.length > 0 ? selected : 'code';
  const needsLeadingNewline = start > 0 && value[start - 1] !== '\n';
  const needsTrailingNewline = end < value.length && value[end] !== '\n';
  const leading = needsLeadingNewline ? '\n' : '';
  const trailing = needsTrailingNewline ? '\n' : '';
  const opening = `${leading}\`\`\`\n`;
  const insertedText = `${opening}${content}\n\`\`\`${trailing}`;
  const contentStart = start + opening.length;

  return {
    nextValue: `${value.slice(0, start)}${insertedText}${value.slice(end)}`,
    replaceStart: start,
    replaceEnd: end,
    insertedText,
    selectionStart: contentStart,
    selectionEnd: contentStart + content.length,
  };
}

function prefixLines(
  value: string,
  start: number,
  end: number,
  buildPrefix: (lineIndex: number) => string,
  placeholder: string,
): FormatEdit {
  const lineStart = start === 0 ? 0 : value.lastIndexOf('\n', start - 1) + 1;
  const effectiveEnd = end > start && value[end - 1] === '\n' ? end - 1 : end;
  const lineEndIndex = value.indexOf('\n', effectiveEnd);
  const lineEnd = lineEndIndex === -1 ? value.length : lineEndIndex;
  const block = value.slice(lineStart, lineEnd);

  if (block.length === 0) {
    const prefix = buildPrefix(0);
    const insertedText = `${prefix}${placeholder}`;
    const contentStart = lineStart + prefix.length;
    return {
      nextValue: `${value.slice(0, lineStart)}${insertedText}${value.slice(lineEnd)}`,
      replaceStart: lineStart,
      replaceEnd: lineEnd,
      insertedText,
      selectionStart: contentStart,
      selectionEnd: contentStart + placeholder.length,
    };
  }

  const lines = block.split('\n');
  const prefixed = lines.map((line, lineIndex) => `${buildPrefix(lineIndex)}${line}`);
  const insertedText = prefixed.join('\n');
  const firstPrefixLength = buildPrefix(0).length;
  const nextSelectionStart = start + firstPrefixLength;
  const nextSelectionEnd = lineStart + insertedText.length;

  return {
    nextValue: `${value.slice(0, lineStart)}${insertedText}${value.slice(lineEnd)}`,
    replaceStart: lineStart,
    replaceEnd: lineEnd,
    insertedText,
    selectionStart: start === end ? nextSelectionEnd : nextSelectionStart,
    selectionEnd: nextSelectionEnd,
  };
}

/**
 * Applies a `FormatEdit` to a `<textarea>` using `document.execCommand('insertText')` when
 * available so the browser keeps its native undo/redo history intact. Returns `true` when the
 * browser command updated the textarea directly.
 */
export function applyEditToTextarea(textarea: HTMLTextAreaElement, edit: FormatEdit): boolean {
  textarea.focus();
  textarea.setSelectionRange(edit.replaceStart, edit.replaceEnd);

  let appliedWithCommand = false;
  if (typeof document !== 'undefined' && typeof document.execCommand === 'function') {
    try {
      appliedWithCommand = document.execCommand('insertText', false, edit.insertedText);
    } catch {
      appliedWithCommand = false;
    }
  }

  if (appliedWithCommand && textarea.value === edit.nextValue) {
    textarea.setSelectionRange(edit.selectionStart, edit.selectionEnd);
    return true;
  }

  return false;
}
