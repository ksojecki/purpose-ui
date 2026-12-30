import { useId, type ChangeEvent, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { joinClassNames } from '../../internal/classNames';
import { Markdown } from '../../typography/Markdown';
import { Field, FieldMessages, fieldDescribedBy, type ControlSize } from '../Field';
import { EditorToolbar, type MarkdownEditorMode } from './EditorToolbar';
import { DEFAULT_MARKDOWN_EDITOR_LABELS, type MarkdownEditorLabels } from './labels';
import { useMarkdownEditor } from './useMarkdownEditor';

export type { MarkdownEditorMode };

export interface MarkdownEditorProps {
  /** Controlled Markdown string. */
  value?: string;
  /** Initial Markdown string for uncontrolled usage. */
  defaultValue?: string;
  /** Called with the next Markdown string whenever the user edits or formats text. */
  onChange?: (value: string) => void;
  /** Visible field label. Wraps the editor in `Field` when provided. */
  label?: string;
  /** Muted helper text rendered below the editor. */
  hint?: string;
  /** Error message rendered below the editor; marks the text area invalid. */
  error?: string;
  /** Placeholder text shown when the text area is empty. */
  placeholder?: string;
  /** Disables editing, toolbar actions, and formatting shortcuts. */
  disabled?: boolean;
  /** Prevents editing while keeping text selectable and previewable. */
  readOnly?: boolean;
  /** Marks the underlying text area as required. */
  required?: boolean;
  /** HTML id for the text area. Defaults to a generated React id. */
  id?: string;
  /** Form field name for native form submission. */
  name?: string;
  /**
   * Visible rows of the text area.
   *
   * @default 6
   */
  rows?: number;
  /**
   * Control density matching `Textarea`.
   *
   * @default 'md'
   */
  controlSize?: ControlSize;
  /**
   * Stretches to the container width.
   *
   * @default true
   */
  fullWidth?: boolean;
  /**
   * Initial view mode.
   *
   * @default 'write'
   */
  defaultMode?: MarkdownEditorMode;
  /**
   * Offers a side-by-side Split mode on wide screens (`md` and up).
   *
   * @default true
   */
  allowSplit?: boolean;
  /** Custom preview renderer. Defaults to `Markdown` inside `Prose`. */
  renderPreview?: (value: string) => ReactNode;
  /** Overrides any visible or accessible string without adding an i18n dependency. */
  labels?: Partial<MarkdownEditorLabels>;
  /** Additional classes applied to the editor frame. */
  className?: string;
  /** Accessible name when `label` is omitted. */
  'aria-label'?: string;
  /** Additional `aria-describedby` ids merged with `hint` and `error`. */
  'aria-describedby'?: string;
}

const TEXT_SIZE_CLASS_NAMES: Record<ControlSize, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-sm',
  lg: 'text-base',
};

function buildPreviewContent(
  currentValue: string,
  emptyPreview: string,
  renderPreview?: (value: string) => ReactNode,
): ReactNode {
  if (currentValue.trim().length === 0) {
    return <p className="text-sm text-base-content/60">{emptyPreview}</p>;
  }
  if (renderPreview !== undefined) {
    return renderPreview(currentValue);
  }
  return <Markdown>{currentValue}</Markdown>;
}

interface EditorPanesProps {
  mode: MarkdownEditorMode;
  controlId: string;
  currentValue: string;
  controlSize: ControlSize;
  describedBy?: string;
  ariaLabel?: string;
  hasError: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  name?: string;
  placeholder?: string;
  rows: number;
  labels: MarkdownEditorLabels;
  renderPreview?: (value: string) => ReactNode;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
}

function EditorPanes({
  mode,
  controlId,
  currentValue,
  controlSize,
  describedBy,
  ariaLabel,
  hasError,
  disabled,
  readOnly,
  required,
  name,
  placeholder,
  rows,
  labels,
  renderPreview,
  textareaRef,
  onChange,
  onKeyDown,
}: EditorPanesProps) {
  return (
    <div className={mode === 'split' ? 'grid grid-cols-1 md:grid-cols-2' : 'flex flex-col'}>
      <textarea
        aria-describedby={describedBy}
        aria-invalid={hasError ? true : undefined}
        aria-label={ariaLabel}
        className={joinClassNames(
          'w-full resize-y bg-transparent px-3 py-2.5 leading-relaxed text-base-content placeholder:text-base-content/50 focus:outline-none',
          TEXT_SIZE_CLASS_NAMES[controlSize],
          mode === 'split' ? 'border-b border-(--hairline) md:border-r md:border-b-0' : undefined,
          mode === 'preview' ? 'hidden' : undefined,
        )}
        disabled={disabled}
        hidden={mode === 'preview'}
        id={controlId}
        name={name}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        readOnly={readOnly}
        ref={textareaRef}
        required={required}
        rows={rows}
        value={currentValue}
      />

      {mode !== 'write' ? (
        <section aria-label={labels.previewRegion} className="min-h-36 overflow-x-auto px-3 py-2.5">
          {buildPreviewContent(currentValue, labels.emptyPreview, renderPreview)}
        </section>
      ) : null}
    </div>
  );
}

function resolveBehaviorOptions(props: MarkdownEditorProps, generatedId: string) {
  const disabled = props.disabled ?? false;
  const readOnly = props.readOnly ?? false;
  return {
    controlId: props.id ?? generatedId,
    allowSplit: props.allowSplit ?? true,
    disabled,
    readOnly,
    isEditingBlocked: disabled || readOnly,
    defaultValue: props.defaultValue ?? '',
    defaultMode: props.defaultMode ?? 'write',
  };
}

function resolveDisplayOptions(props: MarkdownEditorProps) {
  return {
    fullWidth: props.fullWidth ?? true,
    controlSize: props.controlSize ?? 'md',
    required: props.required ?? false,
    rows: props.rows ?? 6,
    labels: { ...DEFAULT_MARKDOWN_EDITOR_LABELS, ...props.labels },
    ariaLabel: props.label ? undefined : props['aria-label'],
  };
}

/**
 * Markdown editor built on a native `<textarea>` with a compact formatting toolbar,
 * Write / Preview / Split modes, keyboard shortcuts, and sanitised preview rendering inside `Prose`.
 *
 * @example
 * ```tsx
 * <MarkdownEditor
 *   label="Release notes"
 *   defaultValue="## Highlights\n\n- **Faster** builds"
 * />
 * ```
 *
 * @intent markdown editor, rich text input, write and preview, formatted notes
 */
export function MarkdownEditor(props: MarkdownEditorProps) {
  const generatedId = useId();
  const behavior = resolveBehaviorOptions(props, generatedId);
  const display = resolveDisplayOptions(props);
  const editor = useMarkdownEditor({
    value: props.value,
    defaultValue: behavior.defaultValue,
    onChange: props.onChange,
    defaultMode: behavior.defaultMode,
    allowSplit: behavior.allowSplit,
    isEditingBlocked: behavior.isEditingBlocked,
  });

  const editorSurface = (
    <div
      className={joinClassNames(
        'purpose-markdown-editor flex flex-col overflow-hidden',
        display.fullWidth ? 'w-full' : 'w-fit',
        behavior.disabled ? 'opacity-60' : undefined,
        props.className,
      )}
      data-disabled={behavior.disabled ? 'true' : undefined}
      data-invalid={props.error ? 'true' : undefined}
    >
      <EditorToolbar
        allowSplit={behavior.allowSplit}
        labels={display.labels}
        mode={editor.mode}
        onFormatAction={editor.runFormatAction}
        onModeChange={editor.setMode}
        toolbarDisabled={behavior.isEditingBlocked || editor.mode === 'preview'}
      />
      <EditorPanes
        ariaLabel={display.ariaLabel}
        controlId={behavior.controlId}
        controlSize={display.controlSize}
        currentValue={editor.currentValue}
        describedBy={fieldDescribedBy(
          behavior.controlId,
          props.hint,
          props.error,
          props['aria-describedby'],
        )}
        disabled={behavior.disabled}
        hasError={Boolean(props.error)}
        labels={display.labels}
        mode={editor.mode}
        name={props.name}
        onChange={editor.handleTextareaChange}
        onKeyDown={editor.handleTextareaKeyDown}
        placeholder={props.placeholder}
        readOnly={behavior.readOnly}
        renderPreview={props.renderPreview}
        required={display.required}
        rows={display.rows}
        textareaRef={editor.textareaRef}
      />
    </div>
  );

  return props.label ? (
    <Field controlId={behavior.controlId} error={props.error} hint={props.hint} label={props.label}>
      {editorSurface}
    </Field>
  ) : (
    <>
      {editorSurface}
      <FieldMessages controlId={behavior.controlId} error={props.error} hint={props.hint} />
    </>
  );
}
