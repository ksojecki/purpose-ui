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
      setActive(
        (active + step + options.length + (active < 0 && step < 0 ? 1 : 0)) % options.length,
      );
    }
  };

  const enter = () => {
    const highlighted = open ? options[active] : undefined;
    if (highlighted) {
      choose(highlighted);
    } else {
      close();
      onSubmit?.(inputValue);
    }
  };

  const escape = () => {
    if (open) {
      close();
    } else if (inputValue !== '') {
      onInputChange('');
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const handlers: Record<string, () => void> = {
      ArrowDown: () => move(1),
      ArrowUp: () => move(-1),
      Enter: enter,
      Escape: escape,
    };
    const handler = handlers[event.key];
    if (handler) {
      event.preventDefault();
      handler();
    }
  };

  const type = (value: string) => {
    setActive(-1);
    setOpen(true);
    onInputChange(value);
  };

  return { active, choose, close, onKeyDown, open, openList: () => setOpen(true), type };
}
