import { render, screen } from '@testing-library/react';
import { DescriptionList } from './DescriptionList';

const items = [
  { term: 'Timetables', description: 'GTFS feeds' },
  { term: 'Addresses', description: 'OpenStreetMap' },
];

describe('DescriptionList', () => {
  it('pairs each term with its description', () => {
    render(<DescriptionList aria-label="Data sources" items={items} />);

    const list = screen.getByLabelText('Data sources');
    expect(list.tagName).toBe('DL');
    const terms = screen.getAllByRole('term');
    expect(terms.map((term) => term.textContent)).toEqual(['Timetables', 'Addresses']);
    expect(terms.map((term) => term.nextElementSibling?.tagName)).toEqual(['DD', 'DD']);
    expect(screen.getAllByRole('definition').map((dd) => dd.textContent)).toEqual([
      'GTFS feeds',
      'OpenStreetMap',
    ]);
    expect(terms[0]?.parentElement?.tagName).toBe('DIV');
  });

  it('lays out terms in a column from sm up by default', () => {
    render(<DescriptionList aria-label="Data sources" items={items} />);

    expect(screen.getByLabelText('Data sources').className).toContain('sm:grid-cols-');
  });

  it('stacks every pair with layout="stacked"', () => {
    render(<DescriptionList aria-label="Data sources" items={items} layout="stacked" />);

    expect(screen.getByLabelText('Data sources').className).not.toContain('grid-cols');
  });
});
