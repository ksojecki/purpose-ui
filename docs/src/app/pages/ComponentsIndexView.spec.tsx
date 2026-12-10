import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { ComponentsIndexPage } from '../content/manifest';
import { ComponentsIndexView } from './ComponentsIndexView';

const page: ComponentsIndexPage = {
  description: 'Every component.',
  headings: [],
  kind: 'components',
  path: '/components/',
  title: 'Components',
};

describe('ComponentsIndexView', () => {
  it('shows a Components > All components breadcrumb', () => {
    render(
      <MemoryRouter>
        <ComponentsIndexView page={page} />
      </MemoryRouter>,
    );
    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(breadcrumb).getByText('Components')).toBeInTheDocument();
    expect(within(breadcrumb).getByText('All components')).toHaveAttribute('aria-current', 'page');
  });
});
