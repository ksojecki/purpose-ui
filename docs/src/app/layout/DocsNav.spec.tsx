import { screen, within } from '@testing-library/react';
import { render } from '../../renderWithIcons';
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
  it('lists Overview, Get started and Changelog in the unheaded top section', () => {
    renderNav();

    const [topList] = screen.getAllByRole('list');
    const links = within(topList)
      .getAllByRole('link')
      .map((link) => link.textContent);
    expect(links).toEqual(['Overview', 'Get started', 'Changelog']);
  });

  it('keeps Guides free of top-level pages and Changelog', () => {
    renderNav();

    expect(sectionLinks('Guides')).toEqual([
      'Purposes',
      'Theming',
      'Theme generator',
      'Icons',
      'Contributing',
    ]);
  });

  it('keeps All components in More and no longer lists the changelog there', () => {
    renderNav();

    expect(sectionLinks('More')).toEqual(['All components']);
  });
});
