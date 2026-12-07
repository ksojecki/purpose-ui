import { fireEvent, render, screen } from '@testing-library/react';
import { Popover, type PopoverProps } from './Popover';

function getPanel() {
  const panel = screen
    .getByText('Walking time counts from your address.')
    .closest<HTMLElement>('[popover]');
  if (!panel) {
    throw new Error('Panel not found');
  }
  return panel;
}

function renderPopover(props: Partial<Parameters<typeof Popover>[0]> = {}) {
  return render(
    <Popover trigger="?" triggerLabel="About walking time" {...props}>
      Walking time counts from your address.
    </Popover>,
  );
}

describe('Popover', () => {
  it('makes the trigger a disclosure for the panel', () => {
    renderPopover();

    const trigger = screen.getByRole('button', { name: 'About walking time' });
    const panel = getPanel();
    expect(trigger.hasAttribute('aria-haspopup')).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('popovertarget')).toBe(panel.id);
    expect(panel.getAttribute('popover')).toBe('auto');
    expect(trigger.nextElementSibling).toBe(panel);
  });

  it('reports the open state from the toggle event', () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    renderPopover({ onOpenChange });
    const panel = getPanel();

    fireEvent(panel, Object.assign(new Event('toggle'), { newState: 'open' }));

    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(
      screen.getByRole('button', { name: 'About walking time' }).getAttribute('aria-expanded'),
    ).toBe('true');
  });

  it('ignores toggle events from nested details', () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Popover onOpenChange={onOpenChange} trigger="Filters">
        <details open>
          <summary>More</summary>
          Walking time counts from your address.
        </details>
      </Popover>,
    );

    fireEvent(
      screen.getByText('More').closest('details') as HTMLElement,
      Object.assign(new Event('toggle'), { newState: 'closed' }),
    );

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('opens and closes the panel when the parent sets open', () => {
    const { rerender } = renderPopover({ open: true });
    const panel = getPanel();
    panel.showPopover = vi.fn<() => void>();
    panel.hidePopover = vi.fn<() => void>();

    rerender(
      <Popover open={false} trigger="?" triggerLabel="About walking time">
        Walking time counts from your address.
      </Popover>,
    );

    expect(panel.hidePopover).toHaveBeenCalledTimes(1);
  });

  it('applies the trigger purpose, size and shape', () => {
    renderPopover({ triggerPurpose: 'save', triggerSize: 'xs', triggerSquare: true });

    const classes = screen.getByRole('button', { name: 'About walking time' }).classList;
    expect(classes).toContain('btn-primary');
    expect(classes).toContain('btn-xs');
    expect(classes).toContain('btn-square');
  });

  it('disables the trigger', () => {
    renderPopover({ disabled: true });

    expect(
      screen.getByRole('button', { name: 'About walking time' }).hasAttribute('disabled'),
    ).toBe(true);
  });

  it('rejects triggerTone', () => {
    expectTypeOf<PopoverProps>().not.toHaveProperty('triggerTone');
  });
});
