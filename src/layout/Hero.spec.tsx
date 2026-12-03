import { render, screen } from '@testing-library/react';
import { Hero } from './Hero';

describe('Hero', () => {
  it('renders a section with the title as a heading and the children as content', () => {
    const { container } = render(<Hero title="Plan your week">Supporting text</Hero>);

    expect(container.firstElementChild?.tagName).toBe('SECTION');
    expect(screen.getByRole('heading', { name: 'Plan your week' })).toBeTruthy();
    expect(screen.getByText('Supporting text')).toBeTruthy();
  });

  it('is plain by default, with no border or background', () => {
    const { container } = render(<Hero title="Plain" />);
    const section = container.firstElementChild;

    expect(section).not.toHaveClass('bg-base-200');
    expect(section?.className).not.toMatch(/border|shadow/);
  });

  it('adds a theme-token background for appearance="filled"', () => {
    const { container } = render(<Hero appearance="filled" title="Filled" />);

    expect(container.firstElementChild).toHaveClass('bg-base-200', 'text-base-content');
    expect(container.firstElementChild?.className).not.toMatch(/#|bg-(white|black|gray)/);
  });

  it('renders the media slot only when given', () => {
    const { rerender } = render(<Hero title="Media" />);
    expect(screen.queryByTestId('art')).toBeNull();

    rerender(<Hero media={<div data-testid="art" />} title="Media" />);
    expect(screen.getByTestId('art')).toBeTruthy();
  });

  it('merges className and forwards HTML props', () => {
    const { container } = render(<Hero className="custom" id="intro" title="Props" />);

    expect(container.firstElementChild).toHaveClass('custom');
    expect(container.firstElementChild?.id).toBe('intro');
  });

  it('keeps actions in the content reachable by keyboard', () => {
    render(
      <Hero title="Keys">
        <button type="button">Start</button>
      </Hero>,
    );

    screen.getByRole('button', { name: 'Start' }).focus();
    expect(screen.getByRole('button', { name: 'Start' })).toHaveFocus();
  });
});
