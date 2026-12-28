import { readFileSync } from 'node:fs';
import { fireEvent, screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { ReactRouterProvider } from '../react-router/ReactRouterProvider';
import { Button, ButtonSizeProvider } from '../actions/Button';
import { Link, type LinkProps } from './Link';
import { TbPlus } from 'react-icons/tb';

const renderLink = (element: ReactNode) =>
  render(
    <ReactRouterProvider>
      <MemoryRouter>{element}</MemoryRouter>
    </ReactRouterProvider>,
  );

describe('Link', () => {
  it('renders a plain link with the primary link ink', () => {
    renderLink(<Link to="/home">Home</Link>);
    expect(screen.getByRole('link', { name: 'Home' }).className).toBe('link link-primary');
  });

  it('rejects tone and variant', () => {
    expectTypeOf<LinkProps>().not.toHaveProperty('tone');
    expectTypeOf<LinkProps>().not.toHaveProperty('variant');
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

  it('applies size, square and purpose to a button link', () => {
    renderLink(
      <Link asButton fullWidth purpose="create" size="sm" square to="/add">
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

  it('renders the default purpose icon when asButton and square have no children', () => {
    renderLink(<Link aria-label="Edit recipe" asButton purpose="edit" square to="/edit" />);

    const link = screen.getByRole('link', { name: 'Edit recipe' });
    expect(link).toHaveClass('btn', 'btn-neutral', 'btn-soft', 'btn-square');
    expect(link.querySelector('svg')).not.toBeNull();
  });

  it('renders a plain anchor without a router', () => {
    render(<Link to="/invoices">Invoices</Link>);

    expect(screen.getByRole('link', { name: 'Invoices' })).toHaveAttribute('href', '/invoices');
  });

  it('joins a path object and leaves the click to the browser without a router', () => {
    render(<Link to={{ pathname: '/invoices', search: 'year=2026', hash: 'total' }}>Total</Link>);
    const link = screen.getByRole('link', { name: 'Total' });
    const prevented: boolean[] = [];
    const stopNavigation = (event: Event) => {
      prevented.push(event.defaultPrevented);
      event.preventDefault();
    };

    document.addEventListener('click', stopNavigation);
    fireEvent.click(link);
    document.removeEventListener('click', stopNavigation);

    expect(link).toHaveAttribute('href', '/invoices?year=2026#total');
    expect(prevented).toEqual([false]);
  });
});
