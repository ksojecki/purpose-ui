import { useEffect, useRef } from 'react';
import type { ComboboxOption } from './useComboboxState';
import { joinClassNames } from './classNames';

export const COMBOBOX_PANEL_CLASS_NAME =
  'absolute inset-x-0 top-full z-10 mt-1 max-h-72 overflow-y-auto rounded-box border border-base-300 bg-base-100 p-1 text-base-content shadow-(--elevation-3)';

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
  onHighlight: (index: number) => void;
  option: ComboboxOption;
}

function OptionRow({ active, baseId, index, onChoose, onHighlight, option }: OptionRowProps) {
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
          document.getElementById(baseId)?.focus();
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

/** The listbox of a `Combobox`, with group headings. */
export function ComboboxList({
  active,
  baseId,
  label,
  onChoose,
  onHighlight,
  options,
}: {
  active: number;
  baseId: string;
  label?: string;
  onChoose: (option: ComboboxOption) => void;
  onHighlight: (index: number) => void;
  options: readonly ComboboxOption[];
}) {
  const rows = (group: OptionGroup) =>
    group.options.map(({ option, index }) => (
      <OptionRow
        active={index === active}
        baseId={baseId}
        index={index}
        key={option.value}
        onChoose={onChoose}
        onHighlight={onHighlight}
        option={option}
      />
    ));

  return (
    <div
      aria-label={label}
      className={COMBOBOX_PANEL_CLASS_NAME}
      id={`${baseId}-list`}
      role="listbox"
    >
      {groupOptions(options).map((group, groupIndex) =>
        group.name === undefined ? (
          rows(group)
        ) : (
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
            {rows(group)}
          </div>
        ),
      )}
    </div>
  );
}
