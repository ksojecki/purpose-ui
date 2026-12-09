import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { DocsDrawerProvider } from './DocsDrawerContext';
import { DocsNav } from './DocsNav';

function renderNav() {
  return render(
    <MemoryRouter>
      <DocsDrawerProvider>
        <DocsNav />
      </DocsDrawerProvider>
    </MemoryRouter>,
  );
}

function sectionLinks(title: string) {
  const section = screen.getByRole('list', { name: title });
  return within(section)
    .getAllByRole('link')
    .map((link) => link.textContent);
}

describe('DocsNav', () => {
  it('lists the changelog in Guides right after Get started', () => {
    renderNav();

    const guides = sectionLinks('Guides');
    const getStarted = guides.indexOf('Get started');
    expect(getStarted).toBeGreaterThanOrEqual(0);
    expect(guides[getStarted + 1]).toBe('Changelog');
  });

  it('keeps All components in More and no longer lists the changelog there', () => {
    renderNav();

    expect(sectionLinks('More')).toEqual(['All components']);
  });
});
