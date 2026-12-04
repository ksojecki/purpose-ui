import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { Button, ButtonSizeProvider } from '../actions/Button';
import { Link } from './Link';
import { TbPlus } from '../icons';

const renderLink = (element: ReactNode) => render(<MemoryRouter>{element}</MemoryRouter>);

describe('Link', () => {
  it('renders a plain link with the tone class and no ghost class', () => {
    const { unmount } = renderLink(<Link to="/home">Home</Link>);
    expect(screen.getByRole('link', { name: 'Home' }).className).toBe('link link-primary');
    unmount();

    renderLink(
      <Link tone="ghost" to="/home">
        Ghost
      </Link>,
    );
    const ghost = screen.getByRole('link', { name: 'Ghost' });
    expect(ghost.className).toBe('link');
    expect(ghost.className).not.toContain('link-ghost');
  });

  it('renders the accent tone class', () => {
    renderLink(
      <Link tone="accent" to="/new">
        New
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'New' }).className).toBe('link link-accent');
  });

  it('paints link text with the role ink in theme.css', () => {
    const css = readFileSync('theme.css', 'utf8');
    for (const tone of [
      'primary',
      'secondary',
      'accent',
      'neutral',
      'info',
      'success',
      'warning',
      'error',
    ]) {
      expect(css).toMatch(
        new RegExp(
          `\\.link-${tone},\\s*\\.link-${tone}:hover \\{\\s*color: var\\(--color-${tone}-ink, var\\(--color-${tone}\\)\\);`,
        ),
      );
    }
  });

  it('accepts a location object for `to`', () => {
    renderLink(<Link to={{ pathname: '/accounts', search: '?tab=1' }}>Accounts</Link>);

    expect(screen.getByRole('link', { name: 'Accounts' }).getAttribute('href')).toBe(
      '/accounts?tab=1',
    );
  });

  it('shares Button classes when rendered as a button', () => {
    renderLink(
      <>
        <Link asButton purpose="delete" to="/remove">
          Remove
        </Link>
        <Button purpose="delete">Remove button</Button>
      </>,
    );

    const link = screen.getByRole('link', { name: 'Remove' });
    const button = screen.getByRole('button', { name: 'Remove button' });
    expect(link.className).toBe(button.className);
    expect(link.classList.contains('btn-error')).toBe(true);
    expect(link.classList.contains('btn-soft')).toBe(true);
  });

  it('applies size, square and explicit tone to a button link', () => {
    renderLink(
      <Link asButton fullWidth size="sm" square tone="secondary" to="/add">
        <TbPlus />
      </Link>,
    );

    const link = screen.getByRole('link');
    expect(link.classList.contains('btn')).toBe(true);
    expect(link.classList.contains('btn-secondary')).toBe(true);
    expect(link.classList.contains('btn-sm')).toBe(true);
    expect(link.classList.contains('btn-square')).toBe(true);
    expect(link.classList.contains('w-full')).toBe(true);
  });

  it('takes its button size from the nearest ButtonSizeProvider unless it has its own', () => {
    renderLink(
      <ButtonSizeProvider size="sm">
        <Link asButton to="/inherit">
          Inherit
        </Link>
        <Link asButton size="lg" to="/own">
          Own
        </Link>
      </ButtonSizeProvider>,
    );

    expect(screen.getByRole('link', { name: 'Inherit' }).classList.contains('btn-sm')).toBe(true);
    expect(screen.getByRole('link', { name: 'Own' }).classList.contains('btn-lg')).toBe(true);
  });

  it('renders a text link in the primary link ink whatever its purpose', () => {
    renderLink(
      <>
        <Link purpose="delete" to="/a">
          Delete link
        </Link>
        <Link purpose="create" to="/b">
          Create link
        </Link>
      </>,
    );

    expect(screen.getByRole('link', { name: 'Delete link' }).className).toBe('link link-primary');
    expect(screen.getByRole('link', { name: 'Create link' }).className).toBe('link link-primary');
  });

  it('applies purpose and emphasis to a button link like Button does', () => {
    renderLink(
      <>
        <Link asButton emphasis="low" purpose="back" to="/">
          Back link
        </Link>
        <Button emphasis="low" purpose="back">
          Back button
        </Button>
      </>,
    );

    const link = screen.getByRole('link', { name: 'Back link' });
    const button = screen.getByRole('button', { name: 'Back button' });
    expect(link).toHaveClass('btn', 'btn-default', 'btn-ghost');
    expect(link.className).toBe(button.className);
  });

  it('keeps a button link with the proceed purpose solid primary', () => {
    renderLink(
      <Link asButton purpose="proceed" to="/next">
        Next
      </Link>,
    );

    const link = screen.getByRole('link', { name: 'Next' });
    expect(link).toHaveClass('btn-primary');
    expect(link).not.toHaveClass('btn-soft', 'btn-ghost');
  });
});
