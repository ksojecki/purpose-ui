import { screen } from '@testing-library/react';
import { render } from '../../renderWithIcons';
import { describe, expect, it } from 'vitest';
import OverviewPalettesExample from '../../examples/guides/overview-palettes';

describe('overview palettes example', () => {
  it('renders one captioned card per palette', () => {
    render(<OverviewPalettesExample />);
    for (const name of ['generic', 'ocean', 'forest', 'ember']) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    expect(screen.getAllByText('Monthly budget')).toHaveLength(4);
  });

  it('hides forest and ember below md', () => {
    render(<OverviewPalettesExample />);
    expect(screen.getByText('forest').parentElement).toHaveClass('hidden', 'md:flex');
    expect(screen.getByText('ember').parentElement).toHaveClass('hidden', 'md:flex');
    expect(screen.getByText('generic').parentElement).not.toHaveClass('hidden');
  });

  it('sets data-theme to the palette in the light scheme', () => {
    render(<OverviewPalettesExample />);
    expect(screen.getByText('ember').parentElement?.querySelector('[data-theme]')).toHaveAttribute(
      'data-theme',
      'ember',
    );
  });
});
