import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { DocsPageHeader } from './DocsPageHeader';

describe('DocsPageHeader', () => {
  it('shows the trail, title, lead, import and facts', () => {
    render(
      <MemoryRouter>
        <DocsPageHeader
          breadcrumbs={[{ label: 'Components', to: '/components/' }, { label: 'CopyButton' }]}
          description="Copies a value."
          facts={[{ label: 'Group', value: 'Actions' }]}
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
    expect(screen.getByText('Group')).toBeInTheDocument();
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
