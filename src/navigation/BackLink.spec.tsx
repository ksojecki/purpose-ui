import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { BackLink } from './BackLink';

describe('BackLink', () => {
  it('links to the parent page and is named Back by default', () => {
    render(
      <MemoryRouter>
        <BackLink to="/recipes" />
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: 'Back' });
    expect(link).toHaveAttribute('href', '/recipes');
    expect(link.classList).toContain('btn');
    expect(link.querySelector('svg')).not.toBeNull();
  });

  it('shows custom text', () => {
    render(
      <MemoryRouter>
        <BackLink to="/recipes">All recipes</BackLink>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'All recipes' })).toHaveAttribute('href', '/recipes');
  });
});
