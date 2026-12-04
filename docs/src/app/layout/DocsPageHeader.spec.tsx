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

  it('renders the title alone', () => {
    render(
      <MemoryRouter>
        <DocsPageHeader title="Theme generator" />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Theme generator');
  });
});
