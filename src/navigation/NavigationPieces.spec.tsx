import { fireEvent, screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { useState } from 'react';
import { vi } from 'vitest';
import { ExternalLink } from './ExternalLink';
import { PeriodNavigator } from './PeriodNavigator';
import { SkipLink } from './SkipLink';

const MONTHS = ['March 2026', 'April 2026', 'May 2026'];

function MonthStepper({ lastIndex = MONTHS.length - 1 }: { lastIndex?: number }) {
  const [index, setIndex] = useState(0);
  return (
    <PeriodNavigator
      label={MONTHS[index]}
      nextDisabled={index >= lastIndex}
      nextLabel="Next month"
      onNext={() => setIndex(index + 1)}
      onPrevious={() => setIndex(index - 1)}
      previousDisabled={index === 0}
      previousLabel="Previous month"
    />
  );
}

describe('PeriodNavigator', () => {
  it('calls the handlers and shows the new label in a polite live region', () => {
    render(<MonthStepper />);
    const live = screen.getByText('March 2026');
    expect(live.getAttribute('aria-live')).toBe('polite');

    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));

    expect(screen.getByText('April 2026')).toBe(live);
  });

  it('disables the previous button on the first period and the next button on the last', () => {
    render(<MonthStepper lastIndex={0} />);

    expect(screen.getByRole('button', { name: 'Previous month' }).hasAttribute('disabled')).toBe(
      true,
    );
    expect(screen.getByRole('button', { name: 'Next month' }).hasAttribute('disabled')).toBe(true);
  });

  it('calls onPrevious', () => {
    const onPrevious = vi.fn<() => void>();
    render(
      <PeriodNavigator
        label="April 2026"
        nextLabel="Next"
        onNext={vi.fn<() => void>()}
        onPrevious={onPrevious}
        previousLabel="Previous"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));

    expect(onPrevious).toHaveBeenCalledTimes(1);
  });
});

describe('SkipLink', () => {
  it('links to the main region by default and names itself', () => {
    render(<SkipLink />);

    const link = screen.getByRole('link', { name: 'Skip to content' });
    expect(link.getAttribute('href')).toBe('#main');
  });

  it('takes its target and label from props and hides until focused', () => {
    render(<SkipLink label="Jump to results" targetId="results" />);

    const link = screen.getByRole('link', { name: 'Jump to results' });
    expect(link.getAttribute('href')).toBe('#results');
    expect(link.className).toContain('sr-only');
    expect(link.className).toContain('focus:not-sr-only');
  });
});

describe('ExternalLink', () => {
  it('opens a new tab safely and says so in its accessible name', () => {
    render(<ExternalLink href="https://example.com">Docs</ExternalLink>);

    const link = screen.getByRole('link', { name: 'Docs opens in a new tab' });
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('uses a custom new-tab label', () => {
    render(
      <ExternalLink href="https://example.com" newTabLabel="otwiera się w nowej karcie">
        Dokumentacja
      </ExternalLink>,
    );

    expect(
      screen.getByRole('link', { name: 'Dokumentacja otwiera się w nowej karcie' }),
    ).not.toBeNull();
  });
});
