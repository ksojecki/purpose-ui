import { render, screen } from '@testing-library/react';
import { Kbd } from './Kbd';

describe('Kbd', () => {
  it('renders a small kbd element by default', () => {
    render(<Kbd title="Escape">Esc</Kbd>);

    const key = screen.getByText('Esc');
    expect(key.tagName).toBe('KBD');
    expect(key.className).toBe('kbd kbd-sm');
    expect(key.getAttribute('title')).toBe('Escape');
  });

  it('applies the size class', () => {
    render(<Kbd size="lg">K</Kbd>);

    expect(screen.getByText('K').classList.contains('kbd-lg')).toBe(true);
  });
});
