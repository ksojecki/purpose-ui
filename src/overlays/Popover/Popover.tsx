import { useId, useRef, useState, type ReactNode, type ToggleEvent } from 'react';
import { Button, type ButtonSize, type ButtonTone } from '../../actions/Button';
import { joinClassNames } from '../../internal/classNames';
import { POPOVER_FADE } from '../../internal/popoverFade';
import type { ActionPurpose } from '../../internal/purpose';
import { useControlledPopover } from '../../internal/useControlledPopover';

export type PopoverAlign = 'start' | 'end';

export interface PopoverProps {
  /** Panel content, such as help text or a short form. */
  children: ReactNode;
  /** Trigger content. */
  trigger: ReactNode;
  /** Accessible name for the trigger; include any visible trigger text. Needed when `trigger` is an icon or a symbol. */
  triggerLabel?: string;
  /**
   * Which trigger edge the panel lines up with.
   *
   * @default 'start'
   */
  align?: PopoverAlign;
  /** Controlled open state. Omit it to leave opening and closing to the platform. */
  open?: boolean;
  /** Fires from the popover `toggle` event with the new open state. */
  onOpenChange?: (open: boolean) => void;
  /** Extra panel classes, such as a width. */
  contentClassName?: string;
  /** Extra trigger classes, such as `rounded-full` for a round help button. */
  triggerClassName?: string;
  /**
   * Disables the trigger.
   *
   * @default false
   */
  disabled?: boolean;
  /** @default 'neutral' */
  triggerPurpose?: ActionPurpose;
  /** Explicit trigger tone; wins over the tone of `triggerPurpose`. */
  triggerTone?: ButtonTone;
  /** Trigger button size; `xs` suits a help button next to a label. */
  triggerSize?: ButtonSize;
  /**
   * Square trigger, for an icon.
   *
   * @default false
   */
  triggerSquare?: boolean;
}

// Literal values so the panel hangs from the trigger's start or end edge.
const PANEL_POSITION_AREA: Record<PopoverAlign, string> = {
  start: 'bottom span-right',
  end: 'bottom span-left',
};

/**
 * Trigger button with a non-modal panel in a native popover, for help text or a short form.
 * The trigger is a disclosure: it reports `aria-expanded` but no popup role, and the panel
 * follows it in reading and Tab order. For a list of choices, use `Dropdown` with a `Menu`.
 *
 * @example
 * ```tsx
 * <Popover trigger="?" triggerLabel="About walking time" triggerSize="xs" triggerSquare>
 *   Walking time counts from your address to the first stop.
 * </Popover>
 * ```
 *
 * @intent popover, floating panel
 */
export function Popover({
  children,
  trigger,
  triggerLabel,
  align = 'start',
  open: controlledOpen,
  onOpenChange,
  contentClassName,
  triggerClassName,
  disabled = false,
  triggerPurpose = 'neutral',
  triggerTone,
  triggerSize,
  triggerSquare = false,
}: PopoverProps) {
  const id = useId();
  const anchorName = `--popover-${id.replaceAll(/\W/g, '')}`;
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  function handleToggle(event: ToggleEvent<HTMLDivElement>) {
    // React bubbles toggle events, so a nested popover or <details> would report here too.
    if (event.target !== event.currentTarget) {
      return;
    }
    const isOpen = event.newState === 'open';
    setOpen(isOpen);
    onOpenChange?.(isOpen);
  }

  useControlledPopover(panelRef, controlledOpen);

  return (
    <>
      <Button
        aria-expanded={open}
        aria-label={triggerLabel}
        className={triggerClassName}
        disabled={disabled}
        popoverTarget={id}
        purpose={triggerPurpose}
        size={triggerSize}
        square={triggerSquare}
        style={{ anchorName }}
        tone={triggerTone}
      >
        {trigger}
      </Button>
      <div
        className={joinClassNames(
          'z-10 my-2 max-w-[min(20rem,calc(100vw-2rem))] rounded-box border border-(--hairline) bg-base-100 p-3 text-sm text-base-content shadow-(--elevation-3)',
          POPOVER_FADE,
          contentClassName,
        )}
        id={id}
        onToggle={handleToggle}
        popover="auto"
        ref={panelRef}
        style={{
          positionAnchor: anchorName,
          positionArea: PANEL_POSITION_AREA[align],
          positionTryFallbacks: 'flip-block, flip-inline, flip-block flip-inline',
        }}
      >
        {children}
      </div>
    </>
  );
}
