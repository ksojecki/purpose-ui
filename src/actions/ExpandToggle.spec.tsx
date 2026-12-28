import { fireEvent, screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { useState } from 'react';
import { ExpandToggle, type ExpandToggleProps } from './ExpandToggle';

function Harness(props: Partial<ExpandToggleProps>) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <ExpandToggle
        controls="filters"
        expanded={expanded}
        label="Optional filters"
        onExpandedChange={setExpanded}
        {...props}
      />
      <div hidden={!expanded} id="filters">
        Filters
      </div>
    </>
  );
}

describe('ExpandToggle', () => {
  it('toggles aria-expanded and controls its region', () => {
    render(<Harness />);
    const button = screen.getByRole('button', { name: 'Optional filters' });

    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('aria-controls', 'filters');
    expect(button).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Filters')).toBeVisible();
  });

  it('calls onExpandedChange with the new state', () => {
    const onExpandedChange = vi.fn<(expanded: boolean) => void>();
    render(<ExpandToggle expanded label="Details" onExpandedChange={onExpandedChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Details' }));

    expect(onExpandedChange).toHaveBeenCalledWith(false);
  });

  it('is icon-only by default with the label as tooltip', () => {
    render(<Harness />);
    const button = screen.getByRole('button', { name: 'Optional filters' });

    expect(button).toHaveAttribute('title', 'Optional filters');
    expect(button).not.toHaveTextContent('Optional filters');
  });

  it('turns the chevron when expanded, without motion when reduced', () => {
    render(<Harness />);
    const button = screen.getByRole('button');
    const chevron = button.querySelector('svg');

    expect(chevron).toHaveClass('motion-reduce:transition-none');
    expect(chevron).not.toHaveClass('rotate-180');
    fireEvent.click(button);
    expect(chevron).toHaveClass('rotate-180');
  });

  it('shows the label as text with showLabel', () => {
    render(<Harness showLabel />);

    expect(screen.getByRole('button', { name: 'Optional filters' })).toHaveTextContent(
      'Optional filters',
    );
  });

  it('is a focusable native button', () => {
    render(<Harness />);
    const button = screen.getByRole('button', { name: 'Optional filters' });

    button.focus();

    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveFocus();
    expect(button).not.toHaveAttribute('tabindex');
  });

  it('applies the semantic purpose styling', () => {
    render(<Harness purpose="delete" showLabel />);

    expect(screen.getByRole('button')).toHaveClass('btn-error', 'btn-soft');
  });

  it('applies emphasis in the purpose colour', () => {
    render(<Harness emphasis="low" purpose="utility" />);

    expect(screen.getByRole('button')).toHaveClass('btn-neutral', 'btn-ghost');
  });

  it('applies emphasis with a visible label', () => {
    render(<Harness emphasis="high" purpose="create" showLabel />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('btn-secondary');
    expect(button).not.toHaveClass('btn-soft', 'btn-ghost');
  });
});
