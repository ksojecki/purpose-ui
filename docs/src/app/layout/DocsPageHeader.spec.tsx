import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { DocsPageHeader } from './DocsPageHeader';

describe('DocsPageHeader', () => {
  it('shows the trail, title, lead, import and source link', () => {
    render(
      <MemoryRouter>
        <DocsPageHeader
          breadcrumbs={[{ label: 'Components', to: '/components/' }, { label: 'CopyButton' }]}
          description="Copies a value."
          sourceUrl="https://example.com/source"
          importSnippet={{
            html: '<pre><code>import</code></pre>',
            source: "import { A } from 'b';",
          }}
          title="CopyButton"
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'CopyButton' })).toBeInTheDocument();
    expect(screen.getByText('Copies a value.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View source on GitHub' })).toBeInTheDocument();
  });

  it('shows the headline as the h1 and drops the rule', () => {
    const { container } = render(
      <MemoryRouter>
        <DocsPageHeader
          breadcrumbs={[{ label: 'Docs' }, { label: 'Overview' }]}
          headline="Say what a control does"
          title="Overview"
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Say what a control does');
    expect(screen.queryByRole('heading', { name: 'Overview' })).not.toBeInTheDocument();
    expect(container.querySelector('.divider')).toBeNull();
  });

  it('keeps the rule under a title without a headline', () => {
    const { container } = render(
      <MemoryRouter>
        <DocsPageHeader breadcrumbs={[{ label: 'Docs' }, { label: 'Overview' }]} title="Overview" />
      </MemoryRouter>,
    );
    expect(container.querySelector('.divider')).not.toBeNull();
  });

  it('always renders the breadcrumb trail with the title', () => {
    render(
      <MemoryRouter>
        <DocsPageHeader
          breadcrumbs={[{ label: 'Guides' }, { label: 'Theme generator' }]}
          title="Theme generator"
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Theme generator');
  });

  it('hides breadcrumbs and source links when printing', () => {
    render(
      <MemoryRouter>
        <DocsPageHeader
          breadcrumbs={[{ label: 'Guides' }, { label: 'Theming' }]}
          sourceUrl="https://example.com/source"
          title="Theming"
        />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('navigation', { name: 'Breadcrumb' }).closest('[data-print="hide"]'),
    ).not.toBeNull();
    expect(
      screen.getByRole('link', { name: 'View source on GitHub' }).closest('[data-print="hide"]'),
    ).not.toBeNull();
  });
});
