export interface PageHead {
  description: string;
  title: string;
}

function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

/** Fills the client `index.html` template with one pre-rendered page. */
export function pageHtml(template: string, head: PageHead, body: string): string {
  const meta = `<meta name="description" content="${escapeHtml(head.description)}" />`;
  return template
    .replace('<!--ssr-title-->', escapeHtml(head.title))
    .replace('<!--ssr-head-->', meta)
    .replace('<!--ssr-outlet-->', body);
}

/** Contents of the `version.json` at the root of every docs build. */
export function versionJson(version: string): string {
  return `${JSON.stringify({ version })}\n`;
}
