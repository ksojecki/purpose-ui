import { useId, useState, type ComponentPropsWithRef } from 'react';
import { Field, FieldMessages, fieldDescribedBy, type ControlSize } from '../Field';
import { joinClassNames } from '../../internal/classNames';
import { COMPACT, DropPrompt, SelectedFiles, ZONE_SIZE_CLASS_NAMES } from './FileDropContent';
import { useFileDrop } from './useFileDrop';
import { useFileSelection } from './useFileSelection';
import { useInputNode } from './useInputNode';

export interface FileInputProps extends Omit<ComponentPropsWithRef<'input'>, 'size' | 'type'> {
  label?: string;
  hint?: string;
  error?: string;
  /**
   * `xs` and `sm` draw a compact one-row zone; `md` and `lg` a taller zone with the content stacked.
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
  /** Prompt in the drop zone. Defaults to "Drag and drop a file here" ("…files here" with `multiple`). */
  dropText?: string;
  /** Text of the picker action. Defaults to "Choose file" ("Choose files" with `multiple`). */
  browseText?: string;
  /** Accessible name of the remove button. Defaults to "Remove file" ("Remove files" with `multiple`). */
  removeLabel?: string;
  /**
   * Error shown after a drop of a file that doesn't match `accept`, unless `error` is set.
   *
   * @default "This file type isn't accepted."
   */
  rejectText?: string;
  /** Called with the dropped files that don't match `accept`; nothing is selected then. */
  onReject?: (files: File[]) => void;
}

const ZONE_CLASS_NAME =
  'relative items-center rounded-box border-2 border-dashed bg-base-100 transition-colors has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-(--focus-ring-color)';

type ZoneState = 'error' | 'dragging' | 'disabled' | 'idle';

const ZONE_STATE_CLASS_NAMES: Record<ZoneState, string> = {
  error: 'border-error',
  dragging: 'border-primary bg-primary/5',
  disabled: 'border-(--control-border) opacity-60',
  idle: 'border-(--control-border) hover:border-primary',
};

function zoneClassName(controlSize: ControlSize, state: ZoneState) {
  return joinClassNames(
    ZONE_CLASS_NAME,
    ZONE_SIZE_CLASS_NAMES[controlSize],
    COMPACT[controlSize] ? undefined : 'flex-col justify-center text-center',
    ZONE_STATE_CLASS_NAMES[state],
  );
}

interface ZoneTexts {
  dropText: string;
  browseText: string;
  removeLabel: string;
}

function resolveZoneTexts({
  multiple,
  dropText,
  browseText,
  removeLabel,
}: Pick<FileInputProps, 'multiple' | 'dropText' | 'browseText' | 'removeLabel'>): ZoneTexts {
  return {
    dropText: dropText ?? (multiple ? 'Drag and drop files here' : 'Drag and drop a file here'),
    browseText: browseText ?? (multiple ? 'Choose files' : 'Choose file'),
    removeLabel: removeLabel ?? (multiple ? 'Remove files' : 'Remove file'),
  };
}

function zoneState(error: string | undefined, dragging: boolean, disabled?: boolean): ZoneState {
  if (dragging) {
    return 'dragging';
  }
  if (error) {
    return 'error';
  }
  return disabled ? 'disabled' : 'idle';
}

function FileZoneBody({
  files,
  controlSize,
  disabled,
  texts,
  onRemove,
}: {
  files: File[];
  controlSize: ControlSize;
  disabled?: boolean;
  texts: ZoneTexts;
  onRemove: () => void;
}) {
  if (files.length > 0) {
    return (
      <SelectedFiles
        controlSize={controlSize}
        disabled={disabled}
        files={files}
        onRemove={onRemove}
        removeLabel={texts.removeLabel}
      />
    );
  }
  return (
    <DropPrompt browseText={texts.browseText} controlSize={controlSize} dropText={texts.dropText} />
  );
}

function wrapField(
  control: ReturnType<typeof FileZoneBody>,
  {
    controlId,
    label,
    hint,
    error,
  }: { controlId: string; label?: string; hint?: string; error?: string },
) {
  if (label) {
    return (
      <Field controlId={controlId} error={error} hint={hint} label={label}>
        {control}
      </Field>
    );
  }
  return (
    <>
      {control}
      <FieldMessages controlId={controlId} error={error} hint={hint} />
    </>
  );
}

/**
 * Drop zone with a file picker. Clicking it, or Enter and Space on it, opens the picker; dropped files are
 * selected too, after a check against `accept`. The selected files are listed with a remove button.
 * It stays a native file input: `onChange` gets the native event and `event.currentTarget.files`.
 * Pass `label` to get a labelled Field; omit it for the bare control.
 *
 * @example
 * ```tsx
 * <FileInput accept=".csv,text/csv" hint="CSV up to 5 MB." label="Statement" onChange={pick} />
 * ```
 *
 * @intent file, upload, attach
 */
export function FileInput({
  label,
  hint,
  error,
  controlSize = 'md',
  fullWidth = true,
  dropText,
  browseText,
  removeLabel,
  rejectText = "This file type isn't accepted.",
  id,
  className,
  ref,
  onChange,
  onReject,
  'aria-describedby': callerDescribedBy,
  ...props
}: FileInputProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const [rejected, setRejected] = useState(false);
  const shownError = error ?? (rejected ? rejectText : undefined);
  const texts = resolveZoneTexts({ multiple: props.multiple, dropText, browseText, removeLabel });
  const [input, inputRef] = useInputNode(ref);
  const selection = useFileSelection(input, (event) => {
    setRejected(false);
    onChange?.(event);
  });
  const drop = useFileDrop({
    input,
    accept: props.accept,
    multiple: props.multiple,
    disabled: props.disabled,
    onReject: (files) => {
      setRejected(true);
      onReject?.(files);
    },
  });
  const widthClass = fullWidth ? 'flex w-full' : 'inline-flex self-start justify-self-start';
  const control = (
    <div
      {...drop.handlers}
      className={joinClassNames(
        zoneClassName(controlSize, zoneState(shownError, drop.dragging, props.disabled)),
        widthClass,
        className,
      )}
      data-dragging={drop.dragging || undefined}
      hidden={props.hidden}
    >
      <input
        {...props}
        aria-describedby={fieldDescribedBy(controlId, hint, shownError, callerDescribedBy)}
        aria-invalid={shownError ? true : props['aria-invalid']}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        id={controlId}
        onChange={selection.handleChange}
        ref={inputRef}
        type="file"
      />
      <FileZoneBody
        controlSize={controlSize}
        disabled={props.disabled}
        files={selection.files}
        onRemove={selection.clear}
        texts={texts}
      />
      <span aria-live="polite" className="sr-only">
        {selection.files.map((file) => file.name).join(', ')}
      </span>
    </div>
  );

  return wrapField(control, { controlId, label, hint, error: shownError });
}
