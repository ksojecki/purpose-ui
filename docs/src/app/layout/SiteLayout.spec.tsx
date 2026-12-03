import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { SiteLayout } from './SiteLayout';

describe('SiteLayout', () => {
  it('links to the theme generator from the header', () => {
    const router = createMemoryRouter([{ path: '/', element: <SiteLayout /> }]);
    render(<RouterProvider router={router} />);
    expect(screen.getByRole('link', { name: 'Build a theme' })).toHaveAttribute(
      'href',
      '/theme-generator/',
    );
  });
});
