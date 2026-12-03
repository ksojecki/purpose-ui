import { render, screen } from '@testing-library/react';
import type { BadgePurpose } from '../feedback/Badge';
import { Indicator } from './Indicator';

describe('Indicator', () => {
  it('leaves the child unchanged and names the content for a screen reader', () => {
    render(
      <Indicator content="3" label="3 unread">
        <button type="button">Inbox</button>
      </Indicator>,
    );
    expect(screen.getByRole('button', { name: 'Inbox' })).toBeTruthy();
    expect(screen.getByRole('img', { name: '3 unread' })).toBeTruthy();
  });

  it('keeps the child reachable by keyboard', () => {
    render(
      <Indicator content="3" label="3 unread">
        <button type="button">Inbox</button>
      </Indicator>,
    );
    const button = screen.getByRole('button', { name: 'Inbox' });
    button.focus();
    expect(document.activeElement).toBe(button);
    expect(button.tabIndex).toBe(0);
  });

  it('hides the content from assistive technology without a label', () => {
    render(
      <Indicator content="new">
        <button type="button">Inbox</button>
      </Indicator>,
    );
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('new').getAttribute('aria-hidden')).toBe('true');
  });

  it('renders only the children when hidden', () => {
    render(
      <Indicator content="3" label="3 unread" hidden>
        <button type="button">Inbox</button>
      </Indicator>,
    );
    expect(screen.queryByText('3')).toBeNull();
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByRole('button', { name: 'Inbox' })).toBeTruthy();
  });

  it('pins to the top end by default and follows placement', () => {
    const { rerender } = render(<Indicator content="1">x</Indicator>);
    expect(screen.getByText('1').className).toContain('indicator-top indicator-end');
    rerender(
      <Indicator content="1" placement="bottom-start">
        x
      </Indicator>,
    );
    expect(screen.getByText('1').className).toContain('indicator-bottom indicator-start');
  });

  it('maps each purpose to a badge colour', () => {
    const purposes: Record<BadgePurpose, string> = {
      neutral: 'badge-neutral',
      info: 'badge-info',
      success: 'badge-success',
      warning: 'badge-warning',
      error: 'badge-error',
      tag: 'badge-secondary',
      highlight: 'badge-accent',
    };
    for (const [purpose, className] of Object.entries(purposes)) {
      const { unmount } = render(
        <Indicator content="1" purpose={purpose as BadgePurpose}>
          x
        </Indicator>,
      );
      expect(screen.getByText('1').classList.contains(className)).toBe(true);
      unmount();
    }
  });
});
