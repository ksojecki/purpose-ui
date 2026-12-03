import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Rating } from './Rating';

const RatingHarness = () => {
  const [value, setValue] = useState(3);
  return <Rating label="Rate this recipe" onValueChange={setValue} value={value} />;
};

describe('Rating', () => {
  it('renders a radio group named by the label with five stars by default', () => {
    render(<Rating label="Rate this recipe" onValueChange={() => undefined} value={2} />);

    expect(screen.getByRole('radiogroup', { name: 'Rate this recipe' })).toBeTruthy();
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByRole('radio', { name: '2 of 5' })).toHaveProperty('checked', true);
  });

  it('honours max', () => {
    render(<Rating label="Score" max={3} value={1} />);
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('calls onValueChange with the next value on Right Arrow', () => {
    const onValueChange = vi.fn<(value: number) => void>();
    render(<Rating label="Score" onValueChange={onValueChange} value={3} />);

    fireEvent.keyDown(screen.getByRole('radio', { checked: true }), { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenCalledWith(4);
  });

  it('moves to the next star on Down Arrow and the previous star on Up Arrow', () => {
    const onValueChange = vi.fn<(value: number) => void>();
    render(<Rating label="Score" onValueChange={onValueChange} value={3} />);
    const current = screen.getByRole('radio', { checked: true });

    fireEvent.keyDown(current, { key: 'ArrowDown' });
    expect(onValueChange).toHaveBeenLastCalledWith(4);

    fireEvent.keyDown(current, { key: 'ArrowUp' });
    expect(onValueChange).toHaveBeenLastCalledWith(2);
  });

  it('draws the focus ring on the unmasked label, not on the star shape', () => {
    render(<Rating label="Score" value={3} />);
    const star = screen.getByRole('radio', { name: '3 of 5' });
    const label = star.closest('label');

    expect(label?.className).toContain('has-focus-visible:outline-2');
    expect(star.className).toContain('sr-only');
    expect(star.className).not.toContain('mask');
  });

  it('draws empty stars hollow in forced colors', () => {
    render(<Rating label="Score" value={1} />);
    const polygons = screen
      .getAllByRole('radio')
      .map((radio) => radio.parentElement?.querySelector('polygon'));

    expect(polygons[0]?.getAttribute('class')).toContain('forced-colors:fill-[CanvasText]');
    expect(polygons[1]?.getAttribute('class')).toContain('forced-colors:fill-transparent');
  });

  it('stops at the first star on Left Arrow', () => {
    const onValueChange = vi.fn<(value: number) => void>();
    render(<Rating label="Score" onValueChange={onValueChange} value={1} />);

    fireEvent.keyDown(screen.getByRole('radio', { checked: true }), { key: 'ArrowLeft' });
    expect(onValueChange).toHaveBeenCalledWith(1);
  });

  it('moves focus to the new star', () => {
    render(<RatingHarness />);

    fireEvent.keyDown(screen.getByRole('radio', { checked: true }), { key: 'ArrowRight' });
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: '4 of 5' }));
    expect(screen.getByRole('radio', { name: '4 of 5' })).toHaveProperty('checked', true);
  });

  it('selects a star on click', () => {
    const onValueChange = vi.fn<(value: number) => void>();
    render(<Rating label="Score" onValueChange={onValueChange} value={1} />);

    fireEvent.click(screen.getByRole('radio', { name: '5 of 5' }));
    expect(onValueChange).toHaveBeenCalledWith(5);
  });

  it('renders an image named "value out of max" and no radios when read only', () => {
    render(<Rating label="Score" readOnly value={4} />);

    expect(screen.getByRole('img', { name: '4 out of 5' })).toBeTruthy();
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
  });
});
