import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import OverviewPalettesExample from '../../examples/guides/overview-palettes';

describe('overview palettes example', () => {
  it('renders one captioned card per palette', () => {
    render(<OverviewPalettesExample />);
    for (const name of ['generic', 'budget', 'traffic', 'roadsign']) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    expect(screen.getAllByText('Monthly budget')).toHaveLength(4);
  });

  it('hides budget and traffic below md', () => {
    render(<OverviewPalettesExample />);
    expect(screen.getByText('budget').parentElement).toHaveClass('hidden', 'md:flex');
    expect(screen.getByText('traffic').parentElement).toHaveClass('hidden', 'md:flex');
    expect(screen.getByText('generic').parentElement).not.toHaveClass('hidden');
  });

  it('sets data-theme to the palette in the light scheme', () => {
    render(<OverviewPalettesExample />);
    expect(
      screen.getByText('roadsign').parentElement?.querySelector('[data-theme]'),
    ).toHaveAttribute('data-theme', 'roadsign');
  });
});
