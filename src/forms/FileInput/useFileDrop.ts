import { useRef, useState, type DragEvent } from 'react';
import { fileMatchesAccept } from './fileAccept';

interface FileDropOptions {
  input: HTMLInputElement | null;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  onReject: (files: File[]) => void;
}

/** Puts dropped files into the input and fires `input` and `change`, as a native selection does. */
function copyIntoInput(input: HTMLInputElement, files: File[]) {
  if (typeof DataTransfer !== 'function') {
    return;
  }
  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  input.files = transfer.files;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

/** `accept`: let the input take the files; `reject`: some don't match `accept`; `refuse`: ignore the drop. */
function dropOutcome(files: File[], { accept, multiple, disabled }: Partial<FileDropOptions>) {
  if (disabled || files.length === 0) {
    return 'refuse';
  }
  if (!files.every((file) => fileMatchesAccept(file, accept))) {
    return 'reject';
  }
  return multiple || files.length === 1 ? 'accept' : 'refuse';
}

function hasFiles(event: DragEvent) {
  return Array.from(event.dataTransfer?.types ?? []).includes('Files');
}

/**
 * Drag highlight and drop handling for a zone that has a file input stretched over it. Every drop is
 * handled here, so the browser can't select a file that doesn't match `accept`: matching files are copied
 * into the input, others are refused. Drops without files (links, text) are ignored.
 */
export function useFileDrop({ input, accept, multiple, disabled, onReject }: FileDropOptions) {
  const depth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const inert = () => Boolean(disabled || input?.matches(':disabled'));

  const handleDrop = (event: DragEvent) => {
    depth.current = 0;
    setDragging(false);
    if (event.defaultPrevented) {
      return;
    }
    const files = Array.from(event.dataTransfer?.files ?? []);
    const outcome = dropOutcome(files, { accept, multiple, disabled: inert() });
    event.preventDefault();
    if (outcome === 'reject') {
      onReject(files.filter((file) => !fileMatchesAccept(file, accept)));
    } else if (outcome === 'accept' && input) {
      copyIntoInput(input, files);
    }
  };

  return {
    dragging,
    handlers: {
      onDragEnter: (event: DragEvent) => {
        if (inert() || !hasFiles(event)) {
          return;
        }
        depth.current += 1;
        setDragging(true);
      },
      onDragLeave: () => {
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) {
          setDragging(false);
        }
      },
      onDragOver: (event: DragEvent) => {
        event.preventDefault();
      },
      onDrop: handleDrop,
    },
  };
}
