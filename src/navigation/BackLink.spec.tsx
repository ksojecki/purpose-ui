import { screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { MemoryRouter } from 'react-router';
import { ReactRouterProvider } from '../react-router/ReactRouterProvider';
import { BackLink } from './BackLink';

describe('BackLink', () => {
  it('links to the parent page and is named Back by default', () => {
    render(
      <ReactRouterProvider>
        <MemoryRouter>
          <BackLink to="/recipes" />
        </MemoryRouter>
      </ReactRouterProvider>,
    );

    const link = screen.getByRole('link', { name: 'Back' });
    expect(link).toHaveAttribute('href', '/recipes');
    expect(link.classList).toContain('btn');
    expect(link.querySelector('svg')).not.toBeNull();
  });

  it('shows custom text', () => {
    render(
      <ReactRouterProvider>
        <MemoryRouter>
          <BackLink to="/recipes">All recipes</BackLink>
        </MemoryRouter>
      </ReactRouterProvider>,
    );

    expect(screen.getByRole('link', { name: 'All recipes' })).toHaveAttribute('href', '/recipes');
  });

  it('is a plain anchor without a router', () => {
    render(<BackLink to="/recipes" />);

    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/recipes');
  });
});
