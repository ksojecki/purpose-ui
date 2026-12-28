import { screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { IconButton, type IconButtonProps } from './IconButton';
import { TbHome } from 'react-icons/tb';

describe('IconButton default icons', () => {
  it('shows the refresh icon for retry without an icon prop', () => {
    render(<IconButton label="Retry" purpose="retry" />);

    const button = screen.getByRole('button', { name: 'Retry' });
    expect(button.querySelector('svg')).not.toBeNull();
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(button).toHaveClass('btn-neutral', 'btn-soft');
  });

  it('shows a different icon for each default-icon purpose', () => {
    const purposes = [
      'save',
      'cancel',
      'delete',
      'create',
      'edit',
      'confirm',
      'proceed',
      'back',
      'dismiss',
      'retry',
    ] as const;
    const shapes = purposes.map((purpose) => {
      const { container, unmount } = render(<IconButton label={purpose} purpose={purpose} />);
      const shape = container.querySelector('svg')?.innerHTML ?? '';
      unmount();
      return shape;
    });

    expect(shapes.every((shape) => shape.length > 0)).toBe(true);
    // cancel and dismiss share the cross; every other purpose has its own shape.
    expect(new Set(shapes).size).toBe(purposes.length - 1);
  });

  it('prefers an explicit icon over the default', () => {
    render(<IconButton icon={<TbHome data-testid="home" />} label="Home" purpose="back" />);

    expect(screen.getByTestId('home')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Home' }).querySelectorAll('svg')).toHaveLength(1);
  });

  it('turns arrows around in right-to-left text', () => {
    render(
      <>
        <IconButton label="Back" purpose="back" />
        <IconButton label="Next" purpose="proceed" />
        <IconButton label="Save" purpose="save" />
      </>,
    );

    expect(screen.getByRole('button', { name: 'Back' }).querySelector('svg')).toHaveClass(
      'rtl:-scale-x-100',
    );
    expect(screen.getByRole('button', { name: 'Next' }).querySelector('svg')).toHaveClass(
      'rtl:-scale-x-100',
    );
    expect(screen.getByRole('button', { name: 'Save' }).querySelector('svg')).not.toHaveClass(
      'rtl:-scale-x-100',
    );
  });

  it('requires an icon for purposes that cover many actions', () => {
    expectTypeOf<{ label: string; purpose: 'retry' }>().toExtend<IconButtonProps>();
    expectTypeOf<{ label: string; purpose: 'utility' }>().not.toExtend<IconButtonProps>();
    expectTypeOf<{ label: string; purpose: 'toggle' }>().not.toExtend<IconButtonProps>();
    expectTypeOf<{ label: string; purpose: 'neutral' }>().not.toExtend<IconButtonProps>();
    expectTypeOf<{ label: string }>().not.toExtend<IconButtonProps>();
    expectTypeOf<{
      label: string;
      purpose: 'utility';
      icon: string;
    }>().toExtend<IconButtonProps>();
  });
});

describe('IconButton accessibility', () => {
  it('names the button with its label and tooltip', () => {
    render(<IconButton label="Retry" purpose="retry" />);

    const button = screen.getByRole('button', { name: 'Retry' });
    expect(button).toHaveAttribute('title', 'Retry');
    button.focus();
    expect(button).toHaveFocus();
  });

  it('reports the pressed state of a toggle', () => {
    const { rerender } = render(
      <IconButton icon={<TbHome />} label="Show hidden" pressed={false} purpose="toggle" />,
    );
    const button = screen.getByRole('button', { name: 'Show hidden' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveClass('btn-soft');

    rerender(<IconButton icon={<TbHome />} label="Show hidden" pressed purpose="toggle" />);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).not.toHaveClass('btn-soft');
  });

  it('applies emphasis', () => {
    render(<IconButton emphasis="low" label="Edit" purpose="edit" />);

    expect(screen.getByRole('button', { name: 'Edit' })).toHaveClass('btn-neutral', 'btn-ghost');
  });

  it('stays a ghost button with no purpose', () => {
    render(<IconButton icon={<TbHome />} label="Home" />);

    expect(screen.getByRole('button', { name: 'Home' })).toHaveClass('btn-ghost');
  });
});
