import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { ChangelogPage } from '../content/manifest';
import { ChangelogView } from './ChangelogView';

const page = {
  Content: () => <p>Releases</p>,
  description: 'Release notes.',
  headings: [],
  kind: 'changelog',
  path: '/changelog/',
  title: 'Changelog',
} as unknown as ChangelogPage;

describe('ChangelogView', () => {
  it('shows a Docs > Changelog breadcrumb linked to Overview', () => {
    render(
      <MemoryRouter>
        <ChangelogView page={page} />
      </MemoryRouter>,
    );
    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(breadcrumb).getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/');
    expect(within(breadcrumb).getByText('Changelog')).toHaveAttribute('aria-current', 'page');
  });
});
