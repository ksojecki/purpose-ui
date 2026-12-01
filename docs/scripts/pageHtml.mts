export interface PageHead {
  description: string;
  title: string;
}

function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

/** Fills the client `index.html` template with one pre-rendered page; dev docs are kept out of search results. */
export function pageHtml(template: string, head: PageHead, body: string, channel: string): string {
  const meta = [`<meta name="description" content="${escapeHtml(head.description)}" />`];
  if (channel === 'next') {
    meta.push('<meta name="robots" content="noindex" />');
  }
  return template
    .replace('<!--ssr-title-->', escapeHtml(head.title))
    .replace('<!--ssr-head-->', meta.join('\n    '))
    .replace('<!--ssr-outlet-->', body);
}

/** Contents of the `version.json` at the root of every docs build. */
export function versionJson(version: string): string {
  return `${JSON.stringify({ version })}\n`;
}
