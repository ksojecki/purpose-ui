import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { GuidePage } from '../content/manifest';
import { GuideView } from './GuideView';

const page = {
  Content: () => <p>Body</p>,
  description: 'What the page is for.',
  headings: [],
  title: 'Tool',
} as unknown as GuidePage;

function renderGuide(layout?: 'wide') {
  return render(
    <MemoryRouter>
      <GuideView page={{ ...page, layout }} />
    </MemoryRouter>,
  );
}

describe('GuideView', () => {
  it('shows the breadcrumb and description on a normal guide', () => {
    renderGuide();
    expect(screen.getByText('Guide')).toBeInTheDocument();
    expect(screen.getByText('What the page is for.')).toBeInTheDocument();
  });

  it('shows only the title on a wide tool page', () => {
    renderGuide('wide');
    expect(screen.getByRole('heading', { name: 'Tool' })).toBeInTheDocument();
    expect(screen.queryByText('Guide')).not.toBeInTheDocument();
    expect(screen.queryByText('What the page is for.')).not.toBeInTheDocument();
  });
});
