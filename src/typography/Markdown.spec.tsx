import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Markdown } from './Markdown';

describe('Markdown', () => {
  it('renders headings, paragraphs, inline formatting, lists, blockquotes, rules, and code', () => {
    const source = [
      '# Release Notes',
      '',
      'Summary with **bold**, *italic*, ~~old~~, `inline()`, and [docs](https://sojecki.pl/ui/).',
      '',
      '- First item',
      '- Second item',
      '',
      '1. Step one',
      '2. Step two',
      '',
      '> Quoted line',
      '',
      '---',
      '',
      '```ts',
      'const count = 1;',
      '```',
    ].join('\n');

    const { container } = render(<Markdown>{source}</Markdown>);

    expect(screen.getByRole('heading', { level: 1, name: 'Release Notes' })).toBeInTheDocument();
    expect(container.querySelector('strong')?.textContent).toBe('bold');
    expect(container.querySelector('em')?.textContent).toBe('italic');
    expect(container.querySelector('del')?.textContent).toBe('old');
    expect(container.querySelector('p code')?.textContent).toBe('inline()');

    const link = screen.getByRole('link', { name: 'docs' });
    expect(link).toHaveAttribute('href', 'https://sojecki.pl/ui/');

    const lists = screen.getAllByRole('list');
    expect(lists).toHaveLength(2);
    expect(container.querySelector('ul')).toHaveAttribute('role', 'list');
    expect(container.querySelector('ol')).toHaveAttribute('role', 'list');
    expect(container.querySelector('blockquote p')?.textContent).toBe('Quoted line');
    expect(container.querySelector('hr')).toBeInTheDocument();
    expect(container.querySelector('pre code')?.textContent).toBe('const count = 1;');
  });

  it('renders GFM task lists and tables', () => {
    const source = [
      '- [x] Done task',
      '- [ ] Open task',
      '',
      '| Name | Value |',
      '| :--- | ---: |',
      '| Alpha | 10 |',
    ].join('\n');

    const { container } = render(<Markdown>{source}</Markdown>);

    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  it('neutralises raw HTML and unsafe link protocols', () => {
    const source = [
      '<script>alert("xss")</script>',
      '<img src=x onerror=alert(1)>',
      '[bad](javascript:alert(1))',
      '[obfuscated](java\tscript:alert(1))',
      '[data](data:text/html,<script>alert(1)</script>)',
      '[relative](/docs/getting-started)',
      '[mailto](mailto:test@example.com)',
    ].join('\n\n');

    const { container } = render(<Markdown>{source}</Markdown>);

    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.queryByRole('link', { name: 'bad' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'obfuscated' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'data' })).toBeNull();

    expect(screen.getByText('bad')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'relative' })).toHaveAttribute(
      'href',
      '/docs/getting-started',
    );
    expect(screen.getByRole('link', { name: 'mailto' })).toHaveAttribute(
      'href',
      'mailto:test@example.com',
    );
  });

  it('renders multiline emphasis across soft and hard line breaks', () => {
    const { container } = render(
      <Markdown>{'**bold\nacross lines** and *italic  \nwith break*'}</Markdown>,
    );

    expect(container.querySelector('strong')?.textContent).toBe('bold across lines');
    const emphasis = container.querySelector('em');
    expect(emphasis?.textContent).toBe('italicwith break');
    expect(emphasis?.querySelector('br')).not.toBeNull();
  });

  it('renders nested unordered and ordered lists inside their parent items', () => {
    const source = ['- Parent', '  - Child bullet', '  1. Child ordered', ' - Sibling'].join('\n');
    const { container } = render(<Markdown>{source}</Markdown>);

    const topList = container.querySelector('ul');
    expect(topList).not.toBeNull();
    const topItems = topList?.querySelectorAll(':scope > li');
    expect(topItems).toHaveLength(2);
    expect(topItems?.[0]?.querySelector('ul li')?.textContent).toBe('Child bullet');
    expect(topItems?.[0]?.querySelector('ol li')?.textContent).toBe('Child ordered');
  });

  it('preserves escaped pipes inside Markdown table cells', () => {
    const source = ['| Expression | Result |', '| --- | --- |', '| a \\| b | ok |'].join('\n');
    render(<Markdown>{source}</Markdown>);

    expect(screen.getByRole('cell', { name: 'a | b' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'ok' })).toBeInTheDocument();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToStaticMarkup(<Markdown>{'## Server\n\nHello **SSR**.'}</Markdown>);
    expect(html).toContain('<h2>Server</h2>');
    expect(html).toContain('<strong>SSR</strong>');
  });
});
