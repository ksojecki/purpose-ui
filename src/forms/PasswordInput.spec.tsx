import { fireEvent, screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { describe, expect, it } from 'vitest';
import { PasswordInput } from './PasswordInput';

describe('PasswordInput', () => {
  it('renders a password input with an unpressed toggle', () => {
    render(<PasswordInput label="Password" />);

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Show password' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('switches to text and back, keeping the name', () => {
    render(<PasswordInput label="Password" />);
    const toggle = screen.getByRole('button', { name: 'Show password' });

    fireEvent.click(toggle);
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(toggle);
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });

  it('keeps focus and the caret in the input', () => {
    render(<PasswordInput defaultValue="secret" label="Password" />);
    const input = screen.getByLabelText<HTMLInputElement>('Password');
    input.setSelectionRange(2, 4);

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));

    expect(input).toHaveFocus();
    expect(input.selectionStart).toBe(2);
    expect(input.selectionEnd).toBe(4);
  });

  it('keeps autoComplete in both states', () => {
    render(<PasswordInput autoComplete="current-password" label="Password" />);
    const input = screen.getByLabelText('Password');

    expect(input).toHaveAttribute('autocomplete', 'current-password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('autocomplete', 'current-password');
  });
});
