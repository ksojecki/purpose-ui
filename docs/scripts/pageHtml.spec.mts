import { describe, expect, it } from 'vitest';
import { pageHtml, versionJson } from './pageHtml.mts';

const template =
  '<title><!--ssr-title--></title><!--ssr-head--><div id="root"><!--ssr-outlet--></div>';
const head = { description: 'Buttons & "links"', title: 'Button · Purpose UI' };

describe('pageHtml', () => {
  it('renders stable pages without noindex', () => {
    const html = pageHtml(template, head, '<p>Body</p>', 'stable');
    expect(html).toContain('<title>Button · Purpose UI</title>');
    expect(html).toContain('content="Buttons &amp; &quot;links&quot;"');
    expect(html).toContain('<div id="root"><p>Body</p></div>');
    expect(html).not.toContain('noindex');
  });

  it('marks next pages noindex', () => {
    expect(pageHtml(template, head, '', 'next')).toContain(
      '<meta name="robots" content="noindex" />',
    );
  });
});

describe('versionJson', () => {
  it('holds the version', () => {
    expect(JSON.parse(versionJson('0.5.0-next.1'))).toEqual({ version: '0.5.0-next.1' });
  });
});
