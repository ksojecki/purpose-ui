import { useId, useState, type ComponentPropsWithRef } from 'react';
import { Field, FieldMessages, fieldDescribedBy, type ControlSize } from './Field';
import { joinClassNames } from '../internal/classNames';
import {
  COMPACT,
  DropPrompt,
  SelectedFiles,
  ZONE_SIZE_CLASS_NAMES,
} from '../internal/FileDropContent';
import { useFileDrop } from '../internal/useFileDrop';
import { useFileSelection } from '../internal/useFileSelection';
import { useInputNode } from '../internal/useInputNode';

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

function zoneClassName(
  controlSize: ControlSize,
  state: 'error' | 'dragging' | 'disabled' | 'idle',
) {
  return joinClassNames(
    ZONE_CLASS_NAME,
    ZONE_SIZE_CLASS_NAMES[controlSize],
    COMPACT[controlSize] ? undefined : 'flex-col justify-center text-center',
    {
      error: 'border-error',
      dragging: 'border-primary bg-primary/5',
      disabled: 'border-(--control-border) opacity-60',
      idle: 'border-(--control-border) hover:border-primary',
    }[state],
  );
}

type ZoneProps = Omit<FileInputProps, 'label' | 'hint' | 'error'> & {
  controlId: string;
  describedBy?: string;
  error?: string;
  onRejectedChange: (rejected: boolean) => void;
};

function zoneTexts({ multiple, dropText, browseText, removeLabel }: ZoneProps) {
  return {
    dropText: dropText ?? (multiple ? 'Drag and drop files here' : 'Drag and drop a file here'),
    browseText: browseText ?? (multiple ? 'Choose files' : 'Choose file'),
    removeLabel: removeLabel ?? (multiple ? 'Remove files' : 'Remove file'),
  };
}

function zoneState(error: string | undefined, dragging: boolean, disabled?: boolean) {
  if (dragging) {
    return 'dragging';
  }
  if (error) {
    return 'error';
  }
  return disabled ? 'disabled' : 'idle';
}

function FileDropZone(zoneProps: ZoneProps) {
  const {
    controlId,
    describedBy,
    error,
    controlSize = 'md',
    fullWidth,
    className,
    ref,
    onChange,
    onReject,
    onRejectedChange,
    dropText: _dropText,
    browseText: _browseText,
    removeLabel: _removeLabel,
    rejectText: _rejectText,
    ...props
  } = zoneProps;
  const texts = zoneTexts(zoneProps);
  const [input, inputRef] = useInputNode(ref);
  const selection = useFileSelection(input, (event) => {
    onRejectedChange(false);
    onChange?.(event);
  });
  const drop = useFileDrop({
    input,
    accept: props.accept,
    multiple: props.multiple,
    disabled: props.disabled,
    onReject: (files) => {
      onRejectedChange(true);
      onReject?.(files);
    },
  });

  return (
    <div
      {...drop.handlers}
      className={joinClassNames(
        zoneClassName(controlSize, zoneState(error, drop.dragging, props.disabled)),
        fullWidth ? 'flex w-full' : 'inline-flex self-start justify-self-start',
        className,
      )}
      data-dragging={drop.dragging ? true : undefined}
      hidden={props.hidden}
    >
      <input
        {...props}
        aria-describedby={describedBy}
        aria-invalid={error ? true : props['aria-invalid']}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        id={controlId}
        onChange={selection.handleChange}
        ref={inputRef}
        type="file"
      />
      {selection.files.length > 0 ? (
        <SelectedFiles
          controlSize={controlSize}
          disabled={props.disabled}
          files={selection.files}
          onRemove={selection.clear}
          removeLabel={texts.removeLabel}
        />
      ) : (
        <DropPrompt
          browseText={texts.browseText}
          controlSize={controlSize}
          dropText={texts.dropText}
        />
      )}
      <span aria-live="polite" className="sr-only">
        {selection.files.map((file) => file.name).join(', ')}
      </span>
    </div>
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
 */
export function FileInput({
  label,
  hint,
  error,
  controlSize = 'md',
  fullWidth = true,
  rejectText = "This file type isn't accepted.",
  id,
  'aria-describedby': callerDescribedBy,
  ...props
}: FileInputProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const [rejected, setRejected] = useState(false);
  const shownError = error ?? (rejected ? rejectText : undefined);

  const control = (
    <FileDropZone
      {...props}
      controlId={controlId}
      controlSize={controlSize}
      describedBy={fieldDescribedBy(controlId, hint, shownError, callerDescribedBy)}
      error={shownError}
      fullWidth={fullWidth}
      onRejectedChange={setRejected}
    />
  );

  return label ? (
    <Field controlId={controlId} error={shownError} hint={hint} label={label}>
      {control}
    </Field>
  ) : (
    <>
      {control}
      <FieldMessages controlId={controlId} error={shownError} hint={hint} />
    </>
  );
}
