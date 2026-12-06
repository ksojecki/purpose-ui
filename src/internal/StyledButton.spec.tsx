import { render, screen } from '@testing-library/react';
import { StyledButton } from './StyledButton';

describe('StyledButton', () => {
  it('draws the outline look with its tone', () => {
    render(
      <StyledButton fullWidth look="outline" tone="default">
        Continue with Google
      </StyledButton>,
    );

    expect(screen.getByRole('button', { name: 'Continue with Google' }).className).toBe(
      'btn btn-default btn-outline w-full',
    );
  });

  it('is solid by default and marks a loading button busy and disabled', () => {
    render(
      <StyledButton isLoading tone="primary">
        Saving
      </StyledButton>,
    );

    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button.className).toBe('btn btn-primary');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toBeDisabled();
  });
});
