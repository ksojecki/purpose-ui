import { render, screen } from '@testing-library/react';
import { DeleteButton, EditButton, NewButton } from './IconActionButtons';
import { IconButton } from './IconButton';
import { TbPencil } from '../icons';

describe('IconActionButtons', () => {
  it('gives each icon-only button the accessible name it is given', () => {
    render(
      <>
        <EditButton label="Edit item" onClick={() => undefined} />
        <NewButton label="Add item" onClick={() => undefined} />
        <DeleteButton label="Delete item" onClick={() => undefined} />
      </>,
    );

    expect(screen.getByRole('button', { name: 'Edit item' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add item' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Delete item' })).toBeTruthy();
  });

  it('renders NewButton as a soft secondary button, like the create purpose', () => {
    render(<NewButton label="New invoice" />);

    const button = screen.getByRole('button', { name: 'New invoice' });
    expect(button.classList.contains('btn-secondary')).toBe(true);
    expect(button.classList.contains('btn-soft')).toBe(true);
    expect(button.classList.contains('btn-primary')).toBe(false);
  });

  it('matches IconButton with the same purpose', () => {
    render(
      <>
        <EditButton label="Wrapper" />
        <IconButton icon={<TbPencil />} label="Plain" purpose="edit" />
      </>,
    );

    expect(screen.getByRole('button', { name: 'Wrapper' }).className).toBe(
      screen.getByRole('button', { name: 'Plain' }).className,
    );
  });

  it('lets an explicit tone and variant override the purpose', () => {
    render(
      <>
        <NewButton label="Ghost new" tone="ghost" />
        <DeleteButton label="Outlined delete" variant="outline" />
      </>,
    );

    const ghost = screen.getByRole('button', { name: 'Ghost new' });
    expect(ghost.classList.contains('btn-ghost')).toBe(true);
    expect(ghost.classList.contains('btn-soft')).toBe(false);

    const outlined = screen.getByRole('button', { name: 'Outlined delete' });
    expect(outlined.classList.contains('btn-error')).toBe(true);
    expect(outlined.classList.contains('btn-outline')).toBe(true);
  });

  it('stays a focusable native button with a tooltip matching its name', () => {
    render(<EditButton label="Edit item" />);
    const button = screen.getByRole('button', { name: 'Edit item' });

    button.focus();

    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveFocus();
    expect(button).not.toHaveAttribute('tabindex');
    expect(button).toHaveAttribute('title', 'Edit item');
  });
});
