import { render, screen } from '@testing-library/react';
import { PageHeader } from './PageHeader';

describe('PageHeader', () => {
  it('renders a back link alongside actions once in the DOM', () => {
    render(
      <PageHeader
        actions={<button type="button">Edit</button>}
        appearance="plain"
        back={<a href="/recipes">Back to recipes</a>}
        meta={<span>500 g</span>}
        title="Sourdough"
      />,
    );

    expect(screen.getByRole('link', { name: 'Back to recipes' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Sourdough' })).toBeInTheDocument();
    expect(screen.getByText('500 g')).toBeInTheDocument();
  });
});
