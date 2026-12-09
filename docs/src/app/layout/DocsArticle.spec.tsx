import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { DocsHeading } from '../content/docsHeading';
import { DocsArticle } from './DocsArticle';

const headings: DocsHeading[] = [{ depth: 2, id: 'intro', text: 'Intro' }];

describe('DocsArticle', () => {
  it('shows the contents list beside the body', () => {
    render(
      <MemoryRouter>
        <DocsArticle header={<h1>Guide</h1>} headings={headings}>
          <p>Body</p>
        </DocsArticle>
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Intro' })).toBeInTheDocument();
  });

  it('drops the contents list for a wide page', () => {
    render(
      <MemoryRouter>
        <DocsArticle header={<h1>Guide</h1>} headings={headings} wide>
          <p>Body</p>
        </DocsArticle>
      </MemoryRouter>,
    );
    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Intro' })).not.toBeInTheDocument();
  });

  it('hides the contents list when printing', () => {
    render(
      <MemoryRouter>
        <DocsArticle header={<h1>Guide</h1>} headings={headings}>
          <p>Body</p>
        </DocsArticle>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('navigation', { name: 'On this page' }).closest('aside'),
    ).toHaveAttribute('data-print', 'hide');
  });
});
