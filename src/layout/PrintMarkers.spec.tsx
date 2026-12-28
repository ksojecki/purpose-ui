import { screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { MemoryRouter } from 'react-router';
import { ReactRouterProvider } from '../react-router/ReactRouterProvider';
import { ToastRegion } from '../feedback/Toast';
import { SideNav } from '../navigation/SideNav';
import { PrintOnly } from './PrintOnly';
import { ScreenOnly } from './ScreenOnly';

describe('print markers', () => {
  it('marks PrintOnly content as print-only', () => {
    render(<PrintOnly>Printed from recipes.example.com</PrintOnly>);

    expect(screen.getByText('Printed from recipes.example.com').getAttribute('data-print')).toBe(
      'only',
    );
  });

  it('marks ScreenOnly content to be hidden when printing', () => {
    render(<ScreenOnly>Filters</ScreenOnly>);

    expect(screen.getByText('Filters').getAttribute('data-print')).toBe('hide');
  });

  it('passes other attributes through', () => {
    render(<PrintOnly className="mt-4">Source</PrintOnly>);

    expect(screen.getByText('Source').className).toBe('mt-4');
  });

  it('marks the toast region and the side navigation to be hidden when printing', () => {
    render(
      <ReactRouterProvider>
        <MemoryRouter>
          <ToastRegion>Saved</ToastRegion>
          <SideNav closeLabel="Close" label="Guides" openLabel="Open guides">
            <a href="/x">X</a>
          </SideNav>
        </MemoryRouter>
      </ReactRouterProvider>,
    );

    expect(screen.getByText('Saved').getAttribute('data-print')).toBe('hide');
    expect(screen.getByRole('navigation', { name: 'Guides' }).getAttribute('data-print')).toBe(
      'hide',
    );
  });
});
