// Writes dist/client/<route>/index.html for every docs page, version.json and theme-config.schema.json, and checks that internal links resolve.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { pageHtml, versionJson, type PageHead } from './pageHtml.mts';

interface ServerEntry {
  CHANNEL: string;
  PACKAGE_VERSION: string;
  pageHead: (path: string) => PageHead;
  paths: string[];
  render: (path: string) => string;
}

const dist = resolve(import.meta.dirname, '../dist');
const client = resolve(dist, 'client');
const base = process.env.UI_DOCS_BASE ?? '/';
const template = readFileSync(resolve(client, 'index.html'), 'utf8');
const entry = (await import(
  pathToFileURL(resolve(dist, 'server/entry-server.js')).href
)) as ServerEntry;

function fileFor(path: string) {
  return resolve(client, `.${path}`, path.endsWith('/') ? 'index.html' : '');
}

const pages = entry.paths.map((path) => {
  const html = pageHtml(template, entry.pageHead(path), entry.render(path), entry.CHANNEL);
  const file = fileFor(path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  return { html, path };
});

/** Internal URLs of a page; links inside example previews are only shown, never followed. */
function internalUrls(html: string): string[] {
  const { document } = new JSDOM(html).window;
  return [...document.querySelectorAll('[href], [src]')]
    .filter((element) => element.closest('[data-example-preview]') === null)
    .map((element) =>
      (element.getAttribute('href') ?? element.getAttribute('src') ?? '').replace(/[#?].*$/, ''),
    )
    .filter((url) => url.startsWith(base));
}

const broken = pages.flatMap(({ html, path }) =>
  internalUrls(html)
    .filter((url) => !existsSync(fileFor(`/${url.slice(base.length)}`)))
    .map((url) => `${path} → ${url}`),
);
if (broken.length > 0) {
  throw new Error(`Internal links without a page or asset:\n${[...new Set(broken)].join('\n')}`);
}
writeFileSync(resolve(client, 'version.json'), versionJson(entry.PACKAGE_VERSION));
// THEME_CONFIG_SCHEMA_URL points editors at the stable docs, so the site serves the library's schema.
copyFileSync(
  resolve(import.meta.dirname, '../../theme-config.schema.json'),
  resolve(client, 'theme-config.schema.json'),
);
process.stdout.write(`Pre-rendered ${String(pages.length)} pages into dist/client\n`);
