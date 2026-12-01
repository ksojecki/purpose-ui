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
  inputValue: string;
  options: readonly ComboboxOption[];
  onInputChange: (value: string) => void;
  onSelect: (option: ComboboxOption) => void;
  onSubmit?: (value: string) => void;
}

/** Index after moving `step` from `active`, wrapping; ArrowUp from no highlight goes to the last option. */
const wrapIndex = (active: number, step: number, count: number) =>
  (active + step + count + (active < 0 && step < 0 ? 1 : 0)) % count;

/** Open state, highlight and key handling of `Combobox`. */
export function useComboboxState({
  inputValue,
  options,
  onInputChange,
  onSelect,
  onSubmit,
}: ComboboxStateInput) {
  const [open, setOpen] = useState(false);
  const [rawActive, setActive] = useState(-1);
  const active = rawActive < options.length ? rawActive : -1;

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
      setActive(wrapIndex(active, step, options.length));
    }
    return true;
  };

  /** Without a highlight or `onSubmit`, Enter keeps its native meaning and submits the form. */
  const enter = () => {
    const highlighted = open ? options[active] : undefined;
    close();
    if (highlighted) {
      onSelect(highlighted);
      return true;
    }
    onSubmit?.(inputValue);
    return onSubmit !== undefined;
  };

  const escape = (popupShown: boolean) => {
    close();
    if (!popupShown && inputValue !== '') {
      onInputChange('');
    }
    return true;
  };

  /** Handles the combobox keys. `popupShown` says whether the list or a status message is visible. */
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>, popupShown: boolean) => {
    if (event.defaultPrevented || event.nativeEvent.isComposing) {
      return;
    }
    const handlers: Record<string, () => boolean> = {
      ArrowDown: () => move(1),
      ArrowUp: () => move(-1),
      Enter: enter,
      Escape: () => escape(popupShown),
    };
    if (handlers[event.key]?.()) {
      event.preventDefault();
    }
  };

  const type = (value: string) => {
    setActive(-1);
    setOpen(true);
    onInputChange(value);
  };

  const openList = () => setOpen(true);
  return { active, choose, close, highlight: setActive, onKeyDown, open, openList, type };
}
