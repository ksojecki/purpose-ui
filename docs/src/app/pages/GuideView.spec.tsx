import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { GuidePage } from '../content/manifest';
import { GuideView } from './GuideView';

const page = {
  Content: () => <p>Body</p>,
  description: 'What the page is for.',
  headings: [],
  path: '/tool/',
  section: 'guides',
  title: 'Tool',
} as unknown as GuidePage;

function renderGuide(overrides: Partial<GuidePage> = {}) {
  return render(
    <MemoryRouter>
      <GuideView page={{ ...page, ...overrides }} />
    </MemoryRouter>,
  );
}

describe('GuideView', () => {
  it('shows the Guides breadcrumb and description on a normal guide', () => {
    renderGuide();
    expect(screen.getByText('Guides')).toBeInTheDocument();
    expect(screen.getByText('What the page is for.')).toBeInTheDocument();
  });

  it('keeps the breadcrumb and hides the description on a wide tool page', () => {
    renderGuide({ layout: 'wide' });
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByText('Guides')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tool' })).toBeInTheDocument();
    expect(screen.queryByText('What the page is for.')).not.toBeInTheDocument();
  });

  it('links Docs to / on top-level pages other than Overview', () => {
    renderGuide({ path: '/getting-started/', section: 'top', title: 'Get started' });
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/');
  });

  it('renders Docs without a link on Overview', () => {
    renderGuide({ path: '/', section: 'top', title: 'Overview' });
    expect(screen.getByText('Docs')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Docs' })).not.toBeInTheDocument();
  });
});
