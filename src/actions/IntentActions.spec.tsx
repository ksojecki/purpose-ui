import { fireEvent, render, screen } from '@testing-library/react';
import { ToggleButton } from './ToggleButton';

describe('ToggleButton', () => {
  it('reports the next state and keeps one name', () => {
    const onPressedChange = vi.fn<(pressed: boolean) => void>();
    const { rerender } = render(
      <ToggleButton
        icon={<span data-testid="off" />}
        label="Ignore transaction"
        onPressedChange={onPressedChange}
        pressed={false}
        pressedIcon={<span data-testid="on" />}
      />,
    );
    const button = screen.getByRole('button', { name: 'Ignore transaction' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('off')).toBeInTheDocument();

    fireEvent.click(button);
    expect(onPressedChange).toHaveBeenCalledWith(true);

    rerender(
      <ToggleButton
        icon={<span data-testid="off" />}
        label="Ignore transaction"
        onPressedChange={onPressedChange}
        pressed
        pressedIcon={<span data-testid="on" />}
      />,
    );
    expect(screen.getByRole('button', { name: 'Ignore transaction' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByTestId('on')).toBeInTheDocument();
    fireEvent.click(button);
    expect(onPressedChange).toHaveBeenLastCalledWith(false);
  });
});
