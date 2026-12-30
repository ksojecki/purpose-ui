import { useRef, useState, type KeyboardEvent } from 'react';
import { Icon, type IconName } from '../../internal/Icon';
import { joinClassNames } from '../../internal/classNames';
import type { MarkdownFormatAction } from './formatting';
import type { MarkdownEditorLabels } from './labels';

export type MarkdownEditorMode = 'write' | 'preview' | 'split';

interface ToolbarItem {
  action: MarkdownFormatAction;
  icon: IconName;
  labelKey: keyof MarkdownEditorLabels;
  shortcut?: string;
}

const TOOLBAR_ITEMS: ToolbarItem[] = [
  { action: 'heading', icon: 'heading', labelKey: 'heading' },
  { action: 'bold', icon: 'bold', labelKey: 'bold', shortcut: 'Ctrl+B' },
  { action: 'italic', icon: 'italic', labelKey: 'italic', shortcut: 'Ctrl+I' },
  { action: 'link', icon: 'link', labelKey: 'link', shortcut: 'Ctrl+K' },
  { action: 'inlineCode', icon: 'code', labelKey: 'inlineCode' },
  { action: 'codeBlock', icon: 'codeBlock', labelKey: 'codeBlock' },
  { action: 'bulletList', icon: 'list', labelKey: 'bulletList' },
  { action: 'numberedList', icon: 'listNumbers', labelKey: 'numberedList' },
  { action: 'blockquote', icon: 'quote', labelKey: 'blockquote' },
];

const MODE_BUTTON_BASE =
  'btn btn-sm min-h-11 sm:min-h-7 sm:h-7 px-2.5 rounded-[max(0px,calc(var(--radius-field)-3px))] font-medium';

export interface EditorToolbarProps {
  labels: MarkdownEditorLabels;
  mode: MarkdownEditorMode;
  allowSplit: boolean;
  toolbarDisabled: boolean;
  onModeChange: (nextMode: MarkdownEditorMode) => void;
  onFormatAction: (action: MarkdownFormatAction) => void;
}

function resolveToolbarFocusIndex(key: string, currentIndex: number, count: number): number | null {
  switch (key) {
    case 'ArrowRight':
      return (currentIndex + 1) % count;
    case 'ArrowLeft':
      return (currentIndex - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

function ModeSwitcher({
  labels,
  mode,
  allowSplit,
  onModeChange,
}: {
  labels: MarkdownEditorLabels;
  mode: MarkdownEditorMode;
  allowSplit: boolean;
  onModeChange: (nextMode: MarkdownEditorMode) => void;
}) {
  const modeButtonClass = (target: MarkdownEditorMode, extra?: string) =>
    joinClassNames(
      MODE_BUTTON_BASE,
      extra,
      mode === target ? 'bg-base-100 text-base-content' : 'btn-ghost',
    );

  return (
    <fieldset
      aria-label={labels.modeSwitcher}
      className="segmented-track inline-flex gap-0.5 rounded-field border border-(--control-border) bg-base-200 p-0.5"
    >
      <button
        aria-pressed={mode === 'write'}
        className={modeButtonClass('write')}
        onClick={() => onModeChange('write')}
        type="button"
      >
        {labels.write}
      </button>
      <button
        aria-pressed={mode === 'preview'}
        className={modeButtonClass('preview')}
        onClick={() => onModeChange('preview')}
        type="button"
      >
        {labels.preview}
      </button>
      {allowSplit ? (
        <button
          aria-pressed={mode === 'split'}
          className={modeButtonClass('split', 'hidden md:inline-flex')}
          onClick={() => onModeChange('split')}
          type="button"
        >
          {labels.split}
        </button>
      ) : null}
    </fieldset>
  );
}

export function EditorToolbar({
  labels,
  mode,
  allowSplit,
  toolbarDisabled,
  onModeChange,
  onFormatAction,
}: EditorToolbarProps) {
  const [activeToolbarIndex, setActiveToolbarIndex] = useState(0);
  const toolbarButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleToolbarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const nextIndex = resolveToolbarFocusIndex(event.key, activeToolbarIndex, TOOLBAR_ITEMS.length);
    if (nextIndex === null) {
      return;
    }
    event.preventDefault();
    setActiveToolbarIndex(nextIndex);
    toolbarButtonRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--hairline) bg-base-200/40 px-2 py-1.5">
      <div
        aria-label={labels.toolbar}
        className="flex flex-wrap items-center gap-0.5"
        onKeyDown={handleToolbarKeyDown}
        role="toolbar"
        tabIndex={-1}
      >
        {TOOLBAR_ITEMS.map((item, index) => {
          const actionLabel = labels[item.labelKey];
          const tooltip = item.shortcut ? `${actionLabel} (${item.shortcut})` : actionLabel;
          return (
            <button
              aria-label={actionLabel}
              className="btn btn-ghost btn-square min-h-11 min-w-11 rounded-[max(0px,calc(var(--radius-field)-4px))] sm:h-8 sm:min-h-8 sm:w-8 sm:min-w-8"
              disabled={toolbarDisabled}
              key={item.action}
              onClick={() => onFormatAction(item.action)}
              onFocus={() => setActiveToolbarIndex(index)}
              ref={(element) => {
                toolbarButtonRefs.current[index] = element;
              }}
              tabIndex={index === activeToolbarIndex ? 0 : -1}
              title={tooltip}
              type="button"
            >
              <Icon className="size-4" name={item.icon} />
            </button>
          );
        })}
      </div>

      <ModeSwitcher
        allowSplit={allowSplit}
        labels={labels}
        mode={mode}
        onModeChange={onModeChange}
      />
    </div>
  );
}
