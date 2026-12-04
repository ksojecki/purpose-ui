import { render, screen } from '@testing-library/react';
import { Alert } from './Alert';

describe('Alert', () => {
  it('renders no role when announce is false', () => {
    const { container } = render(
      <Alert announce={false} purpose="error">
        Static notice
      </Alert>,
    );

    expect(container.querySelector('[role]')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('Static notice').classList.contains('alert-error')).toBe(true);
  });

  it('keeps the purpose role when announce is omitted or true', () => {
    const { unmount } = render(<Alert purpose="warning">Problem</Alert>);
    expect(screen.getByRole('alert').textContent).toBe('Problem');
    unmount();

    render(
      <Alert announce purpose="success">
        Done
      </Alert>,
    );
    expect(screen.getByRole('status').textContent).toBe('Done');
  });

  it('is soft when neither emphasis nor variant is given', () => {
    render(<Alert purpose="error">Could not load the list.</Alert>);
    expect(screen.getByRole('alert').classList.contains('alert-soft')).toBe(true);
  });

  it('is solid with high emphasis', () => {
    render(
      <Alert emphasis="high" purpose="warning">
        Problem
      </Alert>,
    );
    const alert = screen.getByRole('alert');
    expect(alert.classList.contains('alert-warning')).toBe(true);
    expect(alert.classList.contains('alert-soft')).toBe(false);
  });

  it('maps the deprecated variant and lets emphasis win', () => {
    const { unmount } = render(
      <Alert purpose="error" variant="solid">
        Solid
      </Alert>,
    );
    expect(screen.getByRole('alert').classList.contains('alert-soft')).toBe(false);
    unmount();

    render(
      <Alert emphasis="normal" purpose="error" variant="solid">
        Soft
      </Alert>,
    );
    expect(screen.getByRole('alert').classList.contains('alert-soft')).toBe(true);
  });

  it('shows a different hidden icon for each purpose', () => {
    const purposes = ['info', 'success', 'warning', 'error'] as const;
    const markup = purposes.map((purpose) => {
      const { container, unmount } = render(<Alert purpose={purpose}>Message</Alert>);
      const icon = container.querySelector('[data-alert-icon]');
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
      const svg = icon?.innerHTML ?? '';
      unmount();
      return svg;
    });
    expect(new Set(markup).size).toBe(purposes.length);
  });

  it('keeps the icon out of the accessible text', () => {
    render(<Alert purpose="success">Saved.</Alert>);
    expect(screen.getByRole('status').textContent).toBe('Saved.');
  });

  it('replaces or removes the icon', () => {
    const { container, unmount } = render(
      <Alert icon={<svg data-testid="custom" />} purpose="info">
        Custom
      </Alert>,
    );
    expect(container.querySelector('[data-alert-icon] [data-testid="custom"]')).not.toBeNull();
    unmount();

    const { container: bare } = render(
      <Alert icon={false} purpose="info">
        Bare
      </Alert>,
    );
    expect(bare.querySelector('[data-alert-icon]')).toBeNull();
  });
});
