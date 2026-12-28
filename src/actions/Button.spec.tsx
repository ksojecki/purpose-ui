import { readFileSync } from 'node:fs';
import { screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { resolveButtonStyle } from '../internal/buttonStyle';
import { Button, type ButtonProps } from './Button';

describe('Button emphasis', () => {
  it('renders high emphasis solid, normal soft and low as the ghost look in the purpose colour', () => {
    render(
      <>
        <Button emphasis="high" purpose="create">
          High
        </Button>
        <Button emphasis="normal" purpose="save">
          Normal
        </Button>
        <Button emphasis="low" purpose="create">
          Low
        </Button>
      </>,
    );

    const high = screen.getByRole('button', { name: 'High' });
    expect(high).toHaveClass('btn-secondary');
    expect(high).not.toHaveClass('btn-soft', 'btn-ghost');

    const normal = screen.getByRole('button', { name: 'Normal' });
    expect(normal).toHaveClass('btn-primary', 'btn-soft');

    const low = screen.getByRole('button', { name: 'Low' });
    expect(low).toHaveClass('btn-secondary', 'btn-ghost');
    expect(low).not.toHaveClass('btn-soft');
  });

  it('keeps the hue of the purpose at every emphasis', () => {
    render(
      <>
        <Button emphasis="high" purpose="delete">
          Delete
        </Button>
        <Button emphasis="low" purpose="delete">
          Remove
        </Button>
      </>,
    );

    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass('btn-error');
    expect(screen.getByRole('button', { name: 'Remove' })).toHaveClass('btn-error', 'btn-ghost');
  });

  it('leaves a ghost purpose as it is', () => {
    render(
      <Button emphasis="high" purpose="dismiss">
        Close
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveClass('btn-ghost');
    expect(button).not.toHaveClass('btn-soft');
  });

  it('applies emphasis to a button with no purpose, which is primary', () => {
    render(<Button emphasis="low">Plain</Button>);

    expect(screen.getByRole('button', { name: 'Plain' })).toHaveClass('btn-primary', 'btn-ghost');
  });

  it('rejects tone and variant', () => {
    expectTypeOf<ButtonProps>().not.toHaveProperty('tone');
    expectTypeOf<ButtonProps>().not.toHaveProperty('variant');
  });
});

describe('Button toggle purpose', () => {
  it('is soft neutral and not pressed by default', () => {
    render(
      <Button pressed={false} purpose="toggle">
        Hidden
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Hidden' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveClass('btn-neutral', 'btn-soft');
  });

  it('is solid neutral when pressed', () => {
    render(
      <Button pressed purpose="toggle">
        Hidden
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Hidden' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveClass('btn-neutral');
    expect(button).not.toHaveClass('btn-soft');
  });

  it('keeps a pressed toggle solid at low emphasis so the state stays visible', () => {
    expect(resolveButtonStyle({ emphasis: 'low', pressed: true, purpose: 'toggle' }).look).toBe(
      'solid',
    );
  });

  it('sets no aria-pressed on an action without a pressed state', () => {
    render(<Button purpose="save">Save</Button>);

    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-pressed');
  });

  it('keeps an unpressed toggle soft on hover and keyboard focus, so only a pressed one is solid', () => {
    const css = readFileSync('theme.css', 'utf8');
    const unpressed = "[aria-pressed='false']:not(:disabled, :active):is(:hover, :focus-visible)";

    expect(css).toContain(`.btn-soft${unpressed} {`);
    for (const role of ['primary', 'secondary', 'accent', 'info', 'success', 'warning', 'error']) {
      expect(css).toMatch(
        new RegExp(
          `\\.btn-soft\\.btn-${role}\\[aria-pressed='false'\\][^{]*\\{\\s*--btn-bg: var\\(--color-${role}-soft\\);`,
        ),
      );
    }
    // Neutral tools rest on a light base-content tint, and an unpressed one keeps it on hover.
    expect(css).toMatch(
      /\.btn-soft\.btn-neutral\[aria-pressed='false'\][^{]*\{\s*--btn-bg: color-mix\(in oklab, var\(--color-base-content\) 6%, var\(--color-base-100\)\);/,
    );
  });
});

describe('Button icon', () => {
  it('shows the purpose default icon before the label, hidden from assistive tech', () => {
    render(
      <Button icon purpose="retry">
        Try again
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Try again' });
    const icon = button.querySelector('svg');
    expect(icon).not.toBeNull();
    expect(icon?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(button.firstElementChild).toContainElement(icon);
  });

  it('mirrors a directional default icon in right-to-left text', () => {
    render(
      <Button icon purpose="back">
        Back
      </Button>,
    );

    expect(screen.getByRole('button', { name: 'Back' }).querySelector('svg')).toHaveClass(
      'rtl:-scale-x-100',
    );
  });

  it('renders an icon element of its own', () => {
    render(
      <Button icon={<svg data-testid="own-icon" />} purpose="utility">
        Export
      </Button>,
    );

    expect(screen.getByTestId('own-icon').closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('shows the spinner instead of the icon while loading', () => {
    render(
      <Button icon isLoading purpose="retry">
        Try again
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Try again' });
    expect(button).toBeDisabled();
    expect(button.querySelector('[aria-hidden="true"] svg')).toBeNull();
  });

  it('accepts the default icon only for purposes that have one', () => {
    expectTypeOf<{ children: string; icon: true; purpose: 'retry' }>().toExtend<ButtonProps>();
    expectTypeOf<{
      children: string;
      icon: true;
      purpose: 'utility';
    }>().not.toExtend<ButtonProps>();
  });
});
