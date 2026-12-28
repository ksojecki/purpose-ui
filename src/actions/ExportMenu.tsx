import { useRef, type KeyboardEvent } from 'react';
import { Dropdown } from '../navigation/Dropdown';
import { Menu, MenuButton, MenuItem } from '../navigation/Menu';
import { Icon } from '../internal/Icon';
import type { ButtonProps } from './Button';
import { useDownload, type DownloadResult, type GeneratedFile } from './useDownload';

export interface ExportFormat extends GeneratedFile {
  /** Menu text, such as "CSV". */
  label: string;
}

export interface ExportMenuProps extends Pick<ButtonProps, 'className' | 'disabled' | 'size'> {
  /** One menu item per format. */
  formats: ExportFormat[];
  /**
   * Accessible name, and the visible text unless `iconOnly`.
   *
   * @default 'Export'
   */
  label?: string;
  /**
   * Show only the icon on the trigger. `label` still names it.
   *
   * @default false
   */
  iconOnly?: boolean;
  /** Menu panel alignment. */
  align?: 'start' | 'end';
  /**
   * Announced after a file is saved.
   *
   * @default 'Export complete'
   */
  savedLabel?: string;
  /**
   * Announced when a format fails.
   *
   * @default 'Export failed'
   */
  failedLabel?: string;
  /** Called after each attempt, for example to show a toast. */
  onExportResult?: (result: DownloadResult, format: ExportFormat) => void;
}

function focusButton(buttons: HTMLButtonElement[], index: number) {
  buttons.at(index % buttons.length)?.focus();
}

/**
 * Menu button that saves the data in one of several file formats. A `utility` action.
 * Enter or Space on the trigger opens the menu and focuses the first format, the arrow keys, Home and End move between formats and Escape closes it.
 *
 * @example
 * ```tsx
 * <ExportMenu
 *   formats={[
 *     { label: 'CSV', filename: 'rows.csv', getFile: buildCsv },
 *     { label: 'JSON', filename: 'rows.json', getFile: buildJson },
 *   ]}
 * />
 * ```
 *
 * @intent export, export formats
 */
export function ExportMenu({
  align,
  className,
  disabled,
  failedLabel = 'Export failed',
  formats,
  iconOnly = false,
  label = 'Export',
  onExportResult,
  savedLabel = 'Export complete',
  size,
}: ExportMenuProps) {
  const download = useDownload<ExportFormat>({
    failedLabel,
    onDownloadResult: onExportResult,
    savedLabel,
  });
  const menuRef = useRef<HTMLDivElement>(null);

  function focusFirstFormat(open: boolean) {
    if (open) {
      menuRef.current?.querySelector('button')?.focus();
    }
  }

  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(menuRef.current?.querySelectorAll('button') ?? []);
    const current = buttons.findIndex((button) => button === document.activeElement);
    if (event.key === 'ArrowDown') {
      focusButton(buttons, current + 1);
    } else if (event.key === 'ArrowUp') {
      focusButton(buttons, current - 1 + buttons.length);
    } else if (event.key === 'Home') {
      focusButton(buttons, 0);
    } else if (event.key === 'End') {
      focusButton(buttons, buttons.length - 1);
    } else {
      return;
    }
    event.preventDefault();
  }

  return (
    <span className="relative inline-flex">
      <Dropdown
        align={align}
        className={className}
        closeOnSelect
        disabled={disabled || download.isPending}
        onOpenChange={focusFirstFormat}
        trigger={
          <>
            <Icon name="exportFile" />
            {iconOnly ? null : label}
          </>
        }
        triggerLabel={label}
        triggerPurpose="utility"
        triggerSize={size}
        triggerSquare={iconOnly}
      >
        {/* The key handler only moves focus between the menu's own buttons. */}
        <div onKeyDown={moveFocus} ref={menuRef} role="presentation">
          <Menu>
            {formats.map((format) => (
              <MenuItem key={format.label}>
                <MenuButton onClick={() => void download.run(format)}>{format.label}</MenuButton>
              </MenuItem>
            ))}
          </Menu>
        </div>
      </Dropdown>
      {download.liveRegion}
    </span>
  );
}
