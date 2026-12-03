import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { findPage } from '../content/manifest';
import { MdxBody } from './MdxBody';

function renderPage(path: string) {
  const page = findPage(path);
  if (page?.Content === undefined) {
    throw new Error(`No MDX page at ${path}`);
  }
  return render(
    <MemoryRouter initialEntries={[path]}>
      <MdxBody Content={page.Content} />
    </MemoryRouter>,
  );
}

describe('MdxBody', () => {
  it('maps every heading and table of a guide to purpose-ui components', () => {
    const { container } = renderPage('/getting-started/');
    const elements = [...container.querySelectorAll('h2, h3, table')];

    expect(elements.length).toBeGreaterThan(0);
    expect(
      elements.filter((element) => element.className === '').map((element) => element.outerHTML),
    ).toEqual([]);
    expect(container.querySelectorAll('table').length).toBeGreaterThan(0);
  });

  it('renders fenced code with the shared code block', () => {
    const { container } = renderPage('/getting-started/');
    const blocks = [...container.querySelectorAll('.docs-code')];

    expect(blocks.length).toBeGreaterThan(0);
    expect(blocks.every((block) => block.classList.contains('overflow-x-auto'))).toBe(true);
    expect(blocks.every((block) => (block as HTMLElement).tabIndex === 0)).toBe(true);
    expect(container.querySelectorAll('[data-shell="true"]').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('button[aria-label="Copy code"]').length).toBe(blocks.length);
  });

  it('resolves relative links against the page path', () => {
    const { container } = renderPage('/components/button/');
    const hrefs = [...container.querySelectorAll('a')].map((link) => link.getAttribute('href'));

    expect(hrefs).toContain('/components/link/');
    expect(hrefs).toContain('/purposes/');
  });

  it('keeps examples out of the prose styles', () => {
    const { container } = renderPage('/components/side-nav/');
    const examples = [...container.querySelectorAll('figure')];

    expect(examples.length).toBeGreaterThan(0);
    expect(examples.filter((example) => example.closest('.max-w-prose') !== null)).toEqual([]);
    expect(container.querySelector('.max-w-prose p')).not.toBeNull();
  });
});
