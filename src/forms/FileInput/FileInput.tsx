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
  /** File requirements shown inside the drop zone (for example, accepted formats and maximum size). */
  requirements?: string;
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
  /**
   * Clears the native input after `onChange` so picked files can be appended to an external list without remounting.
   *
   * @default false
   */
  clearOnSelect?: boolean;
}

const ZONE_CLASS_NAME =
  'purpose-file-zone relative items-center rounded-box border bg-base-200/45 transition-colors has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-(--focus-ring-color)';

type ZoneState = 'error' | 'dragging' | 'disabled' | 'idle';

const ZONE_STATE_CLASS_NAMES: Record<ZoneState, string> = {
  error: 'border-error bg-error/5',
  dragging: 'border-primary bg-primary/8',
  disabled: 'border-(--control-border) bg-base-200/30 opacity-60',
  idle: 'border-(--control-border) hover:border-primary/70 hover:bg-base-200/75',
};

function zoneClassName(controlSize: ControlSize, state: ZoneState, fullWidth: boolean) {
  return joinClassNames(
    ZONE_CLASS_NAME,
    ZONE_SIZE_CLASS_NAMES[controlSize],
    COMPACT[controlSize] ? undefined : 'flex-col justify-center text-center',
    ZONE_STATE_CLASS_NAMES[state],
    fullWidth ? 'flex w-full' : 'inline-flex self-start justify-self-start',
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

function resolveDescribedBy({
  controlId,
  callerDescribedBy,
  requirements,
  hasFiles,
  hint,
  error,
}: {
  controlId: string;
  callerDescribedBy?: string;
  requirements?: string;
  hasFiles: boolean;
  hint?: string;
  error?: string;
}) {
  const requirementsId = requirements && !hasFiles ? `${controlId}-requirements` : undefined;
  const describedBy =
    [callerDescribedBy, requirementsId, fieldDescribedBy(controlId, hint, error)]
      .filter(Boolean)
      .join(' ') || undefined;
  return { requirementsId, describedBy };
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
  dragging,
  requirements,
  requirementsId,
  texts,
  onRemove,
}: {
  files: File[];
  controlSize: ControlSize;
  disabled?: boolean;
  dragging: boolean;
  requirements?: string;
  requirementsId?: string;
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
    <DropPrompt
      browseText={texts.browseText}
      controlSize={controlSize}
      dragging={dragging}
      dropText={texts.dropText}
      requirements={requirements}
      requirementsId={requirementsId}
    />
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

function useFileZone({
  input,
  accept,
  multiple,
  disabled,
  clearOnSelect,
  onChange,
  onReject,
}: Pick<
  FileInputProps,
  'accept' | 'multiple' | 'disabled' | 'clearOnSelect' | 'onChange' | 'onReject'
> & {
  input: HTMLInputElement | null;
}) {
  const [rejected, setRejected] = useState(false);
  const selection = useFileSelection(
    input,
    (event) => {
      setRejected(false);
      onChange?.(event);
    },
    clearOnSelect,
  );
  const drop = useFileDrop({
    input,
    accept,
    multiple,
    disabled,
    onReject: (files) => {
      setRejected(true);
      onReject?.(files);
    },
  });
  return { rejected, selection, drop };
}

/**
 * Drop zone with a file picker. Clicking it, or Enter and Space on it, opens the picker; dropped files are
 * selected too, after a check against `accept`. The selected files are listed with a remove button.
 * It stays a native file input: `onChange` gets the native event and `event.currentTarget.files`.
 * Pass `label` to get a labelled Field; omit it for the bare control.
 *
 * @example
 * ```tsx
 * <FileInput accept=".csv,text/csv" label="Statement" onChange={pick} requirements="CSV up to 5 MB." />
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
  requirements,
  browseText,
  removeLabel,
  rejectText = "This file type isn't accepted.",
  id,
  className,
  clearOnSelect = false,
  ref,
  onChange,
  onReject,
  'aria-describedby': callerDescribedBy,
  ...props
}: FileInputProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const [input, inputRef] = useInputNode(ref);
  const { rejected, selection, drop } = useFileZone({
    input,
    accept: props.accept,
    multiple: props.multiple,
    disabled: props.disabled,
    clearOnSelect,
    onChange,
    onReject,
  });
  const shownError = error ?? (rejected ? rejectText : undefined);
  const texts = resolveZoneTexts({ multiple: props.multiple, dropText, browseText, removeLabel });
  const described = resolveDescribedBy({
    controlId,
    callerDescribedBy,
    requirements,
    hasFiles: selection.files.length > 0,
    hint,
    error: shownError,
  });

  return wrapField(
    <div
      {...drop.handlers}
      className={joinClassNames(
        zoneClassName(controlSize, zoneState(shownError, drop.dragging, props.disabled), fullWidth),
        className,
      )}
      data-dragging={drop.dragging || undefined}
      hidden={props.hidden}
    >
      <input
        {...props}
        aria-describedby={described.describedBy}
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
        dragging={drop.dragging}
        files={selection.files}
        onRemove={selection.clear}
        requirements={requirements}
        requirementsId={described.requirementsId}
        texts={texts}
      />
      <span aria-live="polite" className="sr-only">
        {selection.files.map((file) => file.name).join(', ')}
      </span>
    </div>,
    { controlId, label, hint, error: shownError },
  );
}
