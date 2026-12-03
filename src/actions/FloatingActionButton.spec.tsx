import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FloatingActionButton } from './FloatingActionButton';
import type { ActionPurpose } from '../internal/purpose';

const icon = <svg data-testid="icon" />;

describe('FloatingActionButton', () => {
  it('has the label as its accessible name and type button', () => {
    render(<FloatingActionButton icon={icon} label="New message" />);
    const button = screen.getByRole('button', { name: 'New message' });
    expect(button).toHaveAttribute('type', 'button');
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('is a focusable native button, so Enter and Space activate it', () => {
    render(<FloatingActionButton icon={icon} label="New message" />);
    const button = screen.getByRole('button', { name: 'New message' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).not.toBeDisabled();
    button.focus();
    expect(button).toHaveFocus();
  });

  it('calls onClick once when activated', () => {
    const onClick = vi.fn<() => void>();
    render(<FloatingActionButton icon={icon} label="New message" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('is fixed to the bottom end corner by default', () => {
    render(<FloatingActionButton icon={icon} label="New message" />);
    expect(screen.getByRole('button')).toHaveClass('fixed', 'bottom-4', 'end-4');
  });

  it.each([
    ['bottom-start', ['bottom-4', 'start-4']],
    ['top-end', ['top-4', 'end-4']],
    ['top-start', ['top-4', 'start-4']],
  ] as const)('places the button at %s', (placement, classes) => {
    render(<FloatingActionButton icon={icon} label="Go" placement={placement} />);
    expect(screen.getByRole('button')).toHaveClass('fixed', ...classes);
  });

  it.each<ActionPurpose>(['save', 'cancel', 'delete', 'create', 'edit', 'confirm', 'neutral'])(
    'renders purpose %s',
    (purpose) => {
      render(<FloatingActionButton icon={icon} label="Go" purpose={purpose} />);
      expect(screen.getByRole('button', { name: 'Go' })).toHaveClass('btn');
    },
  );
});
