import type { MouseEvent } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SkipLink } from './SkipLink';

function renderWithTarget(onClick?: (event: MouseEvent<HTMLAnchorElement>) => void) {
  render(
    <>
      <SkipLink onClick={onClick} />
      <main id="main" tabIndex={-1}>
        Content
      </main>
    </>,
  );
  return {
    link: screen.getByRole('link', { name: 'Skip to content' }),
    main: screen.getByRole('main'),
  };
}

describe('SkipLink', () => {
  beforeEach(() => {
    window.HTMLElement.prototype.scrollIntoView = vi.fn<(arg?: ScrollIntoViewOptions) => void>();
    window.matchMedia = vi
      .fn<(query: string) => { matches: boolean }>()
      .mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    document.head.querySelectorAll('base').forEach((base) => base.remove());
  });

  it('points at the target id', () => {
    const { link } = renderWithTarget();

    expect(link.getAttribute('href')).toBe('#main');
  });

  it('focuses the target without following the href, so a base URL cannot move the page', () => {
    const base = document.createElement('base');
    base.href = 'http://localhost/';
    document.head.append(base);
    const { link, main } = renderWithTarget();

    const notPrevented = fireEvent.click(link);

    expect(notPrevented).toBe(false);
    expect(document.activeElement).toBe(main);
    expect(main.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
  });

  it('scrolls without animation when the user prefers reduced motion', () => {
    window.matchMedia = vi
      .fn<(query: string) => { matches: boolean }>()
      .mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
    const { link, main } = renderWithTarget();

    fireEvent.click(link);

    expect(main.scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
  });

  it('leaves the browser to handle a modified click', () => {
    const { link, main } = renderWithTarget();

    const notPrevented = fireEvent.click(link, { ctrlKey: true });

    expect(notPrevented).toBe(true);
    expect(main.scrollIntoView).not.toHaveBeenCalled();
  });

  it('falls back to the href when the target is missing', () => {
    render(<SkipLink targetId="nowhere" />);

    const notPrevented = fireEvent.click(screen.getByRole('link', { name: 'Skip to content' }));

    expect(notPrevented).toBe(true);
  });

  it('calls the consumer onClick and respects its preventDefault', () => {
    const onClick = vi.fn<(event: MouseEvent<HTMLAnchorElement>) => void>((event) =>
      event.preventDefault(),
    );
    const { link, main } = renderWithTarget(onClick);

    fireEvent.click(link);

    expect(onClick).toHaveBeenCalledOnce();
    expect(main.scrollIntoView).not.toHaveBeenCalled();
  });
});
