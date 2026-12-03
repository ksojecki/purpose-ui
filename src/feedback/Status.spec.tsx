import { render, screen } from '@testing-library/react';
import { Status } from './Status';
import type { StatusPurpose } from '../internal/purpose';

describe('Status', () => {
  it('is an image with the label as its name', () => {
    render(<Status purpose="success" label="Online" />);
    expect(screen.getByRole('img', { name: 'Online' })).toBeTruthy();
  });

  it('is hidden from assistive technology without a label', () => {
    const { container } = render(<Status purpose="success" />);
    const dot = container.querySelector('.status');
    expect(dot?.getAttribute('aria-hidden')).toBe('true');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('is not focusable', () => {
    render(<Status label="Online" />);
    expect(screen.getByRole('img').getAttribute('tabindex')).toBeNull();
  });

  it('maps every purpose to a daisyUI class', () => {
    const purposes: Record<StatusPurpose, string> = {
      info: 'status-info',
      success: 'status-success',
      warning: 'status-warning',
      error: 'status-error',
    };
    for (const [purpose, className] of Object.entries(purposes)) {
      const { container, unmount } = render(<Status purpose={purpose as StatusPurpose} />);
      expect(container.querySelector('.status')?.classList.contains(className)).toBe(true);
      unmount();
    }
  });

  it('maps size to a class and keeps a custom class name', () => {
    const { container } = render(<Status size="lg" className="extra" />);
    const dot = container.querySelector('.status');
    expect(dot?.classList.contains('status-lg')).toBe(true);
    expect(dot?.classList.contains('extra')).toBe(true);
  });
});
