import { useRef, useState, type ChangeEvent, type KeyboardEvent, type RefObject } from 'react';
import type { MarkdownEditorMode } from './EditorToolbar';
import { applyEditToTextarea, applyMarkdownFormat, type MarkdownFormatAction } from './formatting';

interface UseMarkdownEditorOptions {
  value?: string;
  defaultValue: string;
  onChange?: (value: string) => void;
  defaultMode: MarkdownEditorMode;
  allowSplit: boolean;
  isEditingBlocked: boolean;
}

function resolveShortcutAction(
  event: KeyboardEvent<HTMLTextAreaElement>,
): MarkdownFormatAction | null {
  if (event.nativeEvent.isComposing || event.keyCode === 229) {
    return null;
  }
  if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) {
    return null;
  }
  switch (event.key.toLowerCase()) {
    case 'b':
      return 'bold';
    case 'i':
      return 'italic';
    case 'k':
      return 'link';
    default:
      return null;
  }
}

function restoreTextareaSelection(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
  selectionStart: number,
  selectionEnd: number,
) {
  queueMicrotask(() => {
    if (textareaRef.current !== null && document.activeElement === textareaRef.current) {
      textareaRef.current.setSelectionRange(selectionStart, selectionEnd);
    }
  });
}

export function useMarkdownEditor({
  value,
  defaultValue,
  onChange,
  defaultMode,
  allowSplit,
  isEditingBlocked,
}: UseMarkdownEditorOptions) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const currentValue = value ?? uncontrolledValue;
  const [mode, setMode] = useState<MarkdownEditorMode>(
    !allowSplit && defaultMode === 'split' ? 'write' : defaultMode,
  );
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const changeEmittedRef = useRef(false);

  const commitValue = (nextValue: string) => {
    if (value === undefined) {
      setUncontrolledValue(nextValue);
    }
    onChange?.(nextValue);
  };

  const handleTextareaChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    changeEmittedRef.current = true;
    commitValue(event.target.value);
  };

  const runFormatAction = (action: MarkdownFormatAction) => {
    if (isEditingBlocked) {
      return;
    }
    const textarea = textareaRef.current;
    if (textarea === null) {
      const edit = applyMarkdownFormat(
        currentValue,
        currentValue.length,
        currentValue.length,
        action,
      );
      commitValue(edit.nextValue);
      return;
    }
    const edit = applyMarkdownFormat(
      textarea.value,
      textarea.selectionStart,
      textarea.selectionEnd,
      action,
    );
    changeEmittedRef.current = false;
    const appliedWithCommand = applyEditToTextarea(textarea, edit);
    if (!appliedWithCommand || !changeEmittedRef.current) {
      commitValue(edit.nextValue);
    }
    restoreTextareaSelection(textareaRef, edit.selectionStart, edit.selectionEnd);
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const shortcutAction = isEditingBlocked ? null : resolveShortcutAction(event);
    if (shortcutAction !== null) {
      event.preventDefault();
      event.stopPropagation();
      runFormatAction(shortcutAction);
    }
  };

  return {
    currentValue,
    mode,
    setMode,
    textareaRef,
    handleTextareaChange,
    handleTextareaKeyDown,
    runFormatAction,
  };
}
