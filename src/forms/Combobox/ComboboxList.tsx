import { useEffect, useRef } from 'react';
import type { ComboboxOption } from './useComboboxState';
import { joinClassNames } from '../../internal/classNames';
import { Spinner } from '../../feedback/Spinner';

export const COMBOBOX_PANEL_CLASS_NAME =
  'absolute inset-x-0 top-full z-10 mt-1 max-h-72 origin-top animate-pop-in overflow-y-auto rounded-box border border-(--hairline) bg-base-100 p-1 text-base-content paper-overlay';

/** Id of the option at `index`, or `undefined` when nothing is highlighted. */
export const comboboxOptionId = (baseId: string, index: number) =>
  index < 0 ? undefined : `${baseId}-option-${index}`;

interface OptionGroup {
  name?: string;
  options: Array<{ option: ComboboxOption; index: number }>;
}

/** Consecutive options with the same `group` form one group; options without a group form unnamed runs. */
function groupOptions(options: readonly ComboboxOption[]) {
  const groups: OptionGroup[] = [];
  options.forEach((option, index) => {
    const last = groups.at(-1);
    if (last && last.name === option.group) {
      last.options.push({ option, index });
    } else {
      groups.push({ name: option.group, options: [{ option, index }] });
    }
  });
  return groups;
}

interface OptionRowProps {
  active: boolean;
  baseId: string;
  index: number;
  onChoose: (option: ComboboxOption) => void;
  onFocusInput: () => void;
  onHighlight: (index: number) => void;
  option: ComboboxOption;
}

function OptionRow({
  active,
  baseId,
  index,
  onChoose,
  onFocusInput,
  onHighlight,
  option,
}: OptionRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const pointed = useRef(false);
  useEffect(() => {
    if (active && !pointed.current) {
      ref.current?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [active]);

  return (
    <div
      aria-selected={active}
      className={joinClassNames(
        'flex cursor-pointer items-center gap-2 rounded-field px-3 py-2 text-sm',
        active ? 'bg-base-200' : undefined,
      )}
      id={`${baseId}-option-${index}`}
      onClick={() => onChoose(option)}
      // Assistive technology can focus an option directly; keyboard users stay in the input.
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onFocusInput();
          onChoose(option);
        }
      }}
      onMouseDown={(event) => event.preventDefault()}
      onMouseLeave={() => {
        pointed.current = false;
      }}
      onMouseMove={() => {
        pointed.current = true;
        if (!active) {
          onHighlight(index);
        }
      }}
      ref={ref}
      role="option"
      tabIndex={-1}
    >
      <span className="min-w-0 flex-1 truncate">{option.label}</span>
      {option.description === undefined ? null : (
        <span className="shrink-0 text-xs text-base-content/70">{option.description}</span>
      )}
    </div>
  );
}

interface OptionGroupRowsProps {
  active: number;
  baseId: string;
  group: OptionGroup;
  onChoose: (option: ComboboxOption) => void;
  onFocusInput: () => void;
  onHighlight: (index: number) => void;
}

function OptionGroupRows({
  active,
  baseId,
  group,
  onChoose,
  onFocusInput,
  onHighlight,
}: OptionGroupRowsProps) {
  return group.options.map(({ option, index }) => (
    <OptionRow
      active={index === active}
      baseId={baseId}
      index={index}
      key={option.value}
      onChoose={onChoose}
      onFocusInput={onFocusInput}
      onHighlight={onHighlight}
      option={option}
    />
  ));
}

/** The listbox of a `Combobox`, with group headings. */
export function ComboboxList({
  active,
  baseId,
  label,
  onChoose,
  onFocusInput,
  onHighlight,
  options,
}: {
  active: number;
  baseId: string;
  label?: string;
  onChoose: (option: ComboboxOption) => void;
  onFocusInput: () => void;
  onHighlight: (index: number) => void;
  options: readonly ComboboxOption[];
}) {
  return (
    <div
      aria-label={label}
      className={COMBOBOX_PANEL_CLASS_NAME}
      id={`${baseId}-list`}
      role="listbox"
    >
      {groupOptions(options).map((group, groupIndex) => {
        const rows = (
          <OptionGroupRows
            active={active}
            baseId={baseId}
            group={group}
            key={`ungrouped-${groupIndex}`}
            onChoose={onChoose}
            onFocusInput={onFocusInput}
            onHighlight={onHighlight}
          />
        );
        if (group.name === undefined) {
          return rows;
        }
        return (
          <div
            aria-labelledby={`${baseId}-group-${groupIndex}`}
            key={`${group.name}-${groupIndex}`}
            role="group"
          >
            <div
              className="px-3 pb-1 pt-2 text-xs font-semibold text-base-content/70"
              id={`${baseId}-group-${groupIndex}`}
              role="presentation"
            >
              {group.name}
            </div>
            {rows}
          </div>
        );
      })}
    </div>
  );
}

/** Stays mounted so screen readers announce the first message too. */
export function ComboboxStatus({ loading, text }: { loading: boolean; text?: string }) {
  return (
    <output
      className={
        text
          ? joinClassNames(COMBOBOX_PANEL_CLASS_NAME, 'flex items-center gap-2 px-3 py-2 text-sm')
          : 'sr-only'
      }
    >
      {loading && text ? <Spinner size="xs" /> : null}
      {text}
    </output>
  );
}

export interface ComboboxPopupProps {
  baseId: string;
  label?: string;
  loading: boolean;
  onFocusInput: () => void;
  options: readonly ComboboxOption[];
  state: {
    active: number;
    choose: (option: ComboboxOption) => void;
    expanded: boolean;
    highlight: (index: number) => void;
    status?: string;
  };
}

export function ComboboxPopup({
  baseId,
  label,
  loading,
  onFocusInput,
  options,
  state,
}: ComboboxPopupProps) {
  return (
    <>
      {state.expanded ? (
        <ComboboxList
          active={state.active}
          baseId={baseId}
          label={label}
          onChoose={state.choose}
          onFocusInput={onFocusInput}
          onHighlight={state.highlight}
          options={options}
        />
      ) : null}
      <ComboboxStatus loading={loading} text={state.status} />
    </>
  );
}
