import { readFileSync } from 'node:fs';
import { screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { Alert, type AlertProps } from './Alert';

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

  it('rejects variant', () => {
    expectTypeOf<AlertProps>().not.toHaveProperty('variant');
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

  it('gives bare ghost buttons in a solid alert the content colour, and leaves soft alerts alone', () => {
    const css = readFileSync('theme.css', 'utf8');
    const roles = 'primary|secondary|accent|neutral|info|success|warning|error';
    const bareGhost = `\\.alert:not\\(\\.alert-soft\\)\\s+\\.btn-ghost:not\\(\\s*(\\.btn-(${roles}),\\s*){7}\\.btn-error`;

    expect(css).toMatch(new RegExp(`${bareGhost}\\s*\\)\\s*\\{\\s*--btn-rest-fg: currentColor;`));
    expect(css).toMatch(
      new RegExp(
        `${bareGhost},\\s*:disabled\\s*\\):is\\(:hover, :active\\)\\s*\\{\\s*color: inherit;\\s*background-color: color-mix\\(in oklab, currentColor 15%, transparent\\);`,
      ),
    );
    // No rule reaches buttons inside a soft alert.
    expect(css).not.toMatch(/(?<!:not\()\.alert-soft[^{,]*\.btn-ghost/);
  });
});
