import { useState, type KeyboardEvent, type ReactNode } from 'react';

export interface ComboboxOption {
  /** Identifies the option; also its React key. */
  value: string;
  /** Text shown in the list. */
  label: string;
  /** Short extra content after the label, such as a badge. */
  description?: ReactNode;
  /** Heading of the group the option belongs to. Consecutive options with the same group share one heading. */
  group?: string;
}

interface ComboboxStateInput {
  controlId: string;
  inputValue: string;
  options: readonly ComboboxOption[];
  disabled?: boolean;
  loading: boolean;
  loadingText: string;
  emptyText?: string;
  onInputChange: (value: string) => void;
  onSelect: (option: ComboboxOption) => void;
  onSubmit?: (value: string) => void;
}

function resolveStatusText(
  loading: boolean,
  loadingText: string,
  inputValue: string,
  emptyText?: string,
) {
  if (loading) {
    return loadingText;
  }
  return inputValue.trim() === '' ? undefined : emptyText;
}

/** Index after moving `step` from `active`, wrapping; ArrowUp from no highlight goes to the last option. */
function nextOptionIndex(active: number, step: number, count: number) {
  if (active < 0) {
    return step > 0 ? 0 : count - 1;
  }
  return (active + step + count) % count;
}

interface KeyActions {
  move: (step: number) => void;
  enter: () => boolean;
  escape: () => void;
}

function dispatchComboboxKey(event: KeyboardEvent<HTMLInputElement>, actions: KeyActions) {
  if (event.defaultPrevented || event.nativeEvent.isComposing) {
    return;
  }
  switch (event.key) {
    case 'ArrowDown': {
      actions.move(1);
      event.preventDefault();
      break;
    }
    case 'ArrowUp': {
      actions.move(-1);
      event.preventDefault();
      break;
    }
    case 'Enter': {
      if (actions.enter()) {
        event.preventDefault();
      }
      break;
    }
    case 'Escape': {
      actions.escape();
      event.preventDefault();
      break;
    }
    default: {
      break;
    }
  }
}

/** Open state, highlight, popup visibility and key handling of `Combobox`. */
export function useComboboxState({
  controlId,
  inputValue,
  options,
  disabled,
  loading,
  loadingText,
  emptyText,
  onInputChange,
  onSelect,
  onSubmit,
}: ComboboxStateInput) {
  const [open, setOpen] = useState(false);
  const [rawActive, setActive] = useState(-1);
  const active = rawActive < options.length ? rawActive : -1;
  const shown = open && !disabled;
  const expanded = shown && options.length > 0;
  const status =
    shown && !expanded ? resolveStatusText(loading, loadingText, inputValue, emptyText) : undefined;
  const popupShown = expanded || status !== undefined;

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const choose = (option: ComboboxOption) => {
    close();
    onSelect(option);
  };

  const move = (step: number) => {
    setOpen(true);
    if (options.length > 0) {
      setActive(nextOptionIndex(active, step, options.length));
    }
  };

  /** Without a highlight or `onSubmit`, Enter keeps its native meaning and submits the form. */
  const enter = () => {
    const highlighted = open ? options[active] : undefined;
    close();
    if (highlighted) {
      onSelect(highlighted);
      return true;
    }
    if (onSubmit !== undefined) {
      onSubmit(inputValue);
      return true;
    }
    return false;
  };

  const escape = () => {
    close();
    if (!popupShown && inputValue !== '') {
      onInputChange('');
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    dispatchComboboxKey(event, { move, enter, escape });
  };

  const type = (value: string) => {
    setActive(-1);
    setOpen(true);
    onInputChange(value);
  };

  const openList = () => setOpen(true);
  const activeDescendant = expanded && active >= 0 ? `${controlId}-option-${active}` : undefined;
  const listId = expanded ? `${controlId}-list` : undefined;
  return {
    active,
    activeDescendant,
    choose,
    close,
    expanded,
    highlight: setActive,
    listId,
    onKeyDown,
    openList,
    status,
    type,
  };
}
