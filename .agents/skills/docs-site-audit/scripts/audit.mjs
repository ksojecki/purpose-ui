#!/usr/bin/env node
// Crawls the docs site and checks every page in every palette, scheme and width.
// Usage: node .agents/skills/docs-site-audit/scripts/audit.mjs [--base URL] [--out DIR]
//   [--widths 375,1280] [--palettes generic,budget,traffic,roadsign] [--schemes light,dark]
//   [--pages /,/getting-started/] [--no-screenshots]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const { values: args } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://localhost:4600/' },
    out: { type: 'string', default: 'review-output/docs-site-audit' },
    widths: { type: 'string', default: '375,1280' },
    palettes: { type: 'string', default: 'generic,budget,traffic,roadsign' },
    schemes: { type: 'string', default: 'light,dark' },
    pages: { type: 'string' },
    'no-screenshots': { type: 'boolean', default: false },
  },
});

const base = new URL(args.base.endsWith('/') ? args.base : `${args.base}/`);
const out = resolve(args.out);
const list = (value) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
const widths = list(args.widths).map(Number);
const palettes = list(args.palettes);
const schemes = list(args.schemes);
// Must match the key and shape in docs/src/app/theme/themeChoice.ts.
const THEME_STORAGE_KEY = 'ui-docs-theme';

mkdirSync(join(out, 'shots'), { recursive: true });

function pageKey(url) {
  const path = new URL(url).pathname.slice(base.pathname.length).replace(/\/$/, '');
  return path === '' ? 'index' : path.replaceAll('/', '_');
}

async function crawl(page) {
  if (args.pages) {
    return list(args.pages).map((path) => new URL(path.replace(/^\//, ''), base).href);
  }
  const seen = new Set([base.href]);
  const queue = [base.href];
  const external = new Set();
  while (queue.length > 0) {
    const url = queue.shift();
    await page.goto(url, { waitUntil: 'networkidle' });
    // Links inside example previews are demo content that `stayOnPage` keeps from navigating.
    const hrefs = await page.$$eval('a[href]', (links) =>
      links.filter((link) => !link.closest('[data-example-preview]')).map((link) => link.href),
    );
    for (const href of hrefs) {
      const target = new URL(href);
      target.hash = '';
      target.search = '';
      if (target.origin !== base.origin || !target.pathname.startsWith(base.pathname)) {
        external.add(target.href);
      } else if (!seen.has(target.href)) {
        seen.add(target.href);
        queue.push(target.href);
      }
    }
  }
  crawl.external = [...external];
  return [...seen];
}

async function linkStatus(urls) {
  const results = await Promise.all(
    urls.map(async (url) => {
      try {
        const response = await fetch(url, { method: 'GET', redirect: 'follow' });
        return { url, status: response.status };
      } catch (error) {
        return { url, status: String(error.cause?.code ?? error.message) };
      }
    }),
  );
  return results.filter((result) => typeof result.status !== 'number' || result.status >= 400);
}

// Runs in the page: overflow offenders, small text and text contrast against the painted background.
function inspectPage() {
  const width = document.documentElement.clientWidth;
  const visible = (element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return (
      style.visibility !== 'hidden' &&
      style.display !== 'none' &&
      Number(style.opacity) > 0 &&
      rect.width > 0 &&
      rect.height > 0 &&
      !element.closest('[popover]:not(:popover-open), .sr-only, [aria-hidden="true"]')
    );
  };
  const describe = (element) => {
    const id = element.id ? `#${element.id}` : '';
    const classes = [...element.classList]
      .slice(0, 3)
      .map((name) => `.${name}`)
      .join('');
    const text = (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return `${element.tagName.toLowerCase()}${id}${classes} "${text}"`;
  };

  const clipped = (element) => {
    for (
      let node = element.parentElement;
      node && node !== document.body;
      node = node.parentElement
    ) {
      if (getComputedStyle(node).overflowX !== 'visible') {
        return true;
      }
    }
    return false;
  };
  const overflow = [];
  const overflowing = document.documentElement.scrollWidth > width;
  for (const element of overflowing ? document.body.querySelectorAll('*') : []) {
    if (clipped(element)) {
      continue;
    }
    const right = element.getBoundingClientRect().right;
    const parentRight = element.parentElement?.getBoundingClientRect().right ?? 0;
    if (right > width + 1 && parentRight <= width + 1 && visible(element)) {
      overflow.push(`${describe(element)} right=${Math.round(right)}px`);
    }
  }

  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (color) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = '#000';
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
  };
  const over = (top, bottom) => ({
    r: top.r * top.a + bottom.r * (1 - top.a),
    g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a),
    a: 1,
  });
  const luminance = ({ r, g, b }) => {
    const channel = (value) => {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  };
  const ratio = (a, b) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
  };
  const background = (element) => {
    const layers = [];
    for (let node = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (
        style.backgroundImage !== 'none' &&
        !style.backgroundImage.startsWith('linear-gradient')
      ) {
        return null;
      }
      const color = rgba(style.backgroundColor);
      if (color.a > 0) {
        layers.push(color);
        if (color.a === 1) {
          break;
        }
      }
    }
    return layers.reduceRight((below, layer) => over(layer, below), {
      r: 255,
      g: 255,
      b: 255,
      a: 1,
    });
  };

  const contrast = new Map();
  const smallText = new Map();
  let unknownBackground = 0;
  for (const element of document.body.querySelectorAll('*')) {
    const ownText = [...element.childNodes].some(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '',
    );
    if (!ownText || !visible(element) || element.closest('[data-example-preview] [disabled]')) {
      continue;
    }
    const style = getComputedStyle(element);
    const size = Number.parseFloat(style.fontSize);
    if (size < 13) {
      const key = `${size}px ${element.tagName.toLowerCase()}`;
      smallText.set(key, smallText.get(key) ?? describe(element));
    }
    const bg = background(element);
    if (bg === null) {
      unknownBackground += 1;
      continue;
    }
    const fg = over(rgba(style.color), bg);
    const weight = Number(style.fontWeight);
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const required = large ? 3 : 4.5;
    const value = ratio(fg, bg);
    if (value < required) {
      const key = `${style.color} on ${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)}`;
      if (!contrast.has(key)) {
        contrast.set(key, {
          ratio: Number(value.toFixed(2)),
          required,
          example: describe(element),
        });
      }
    }
  }

  return {
    scrollWidth: document.documentElement.scrollWidth,
    width,
    overflow: overflow.slice(0, 8),
    contrast: [...contrast.entries()].map(([pair, detail]) => ({ pair, ...detail })),
    smallText: [...smallText.entries()].map(([size, example]) => ({ size, example })),
    unknownBackground,
  };
}

const browser = await chromium.launch();
const crawler = await browser.newPage();
const urls = await crawl(crawler);
await crawler.close();
console.log(`Found ${urls.length} pages under ${base.href}`);

const results = [];
for (const palette of palettes) {
  for (const scheme of schemes) {
    for (const width of widths) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: scheme,
        isMobile: width < 768,
        hasTouch: width < 768,
      });
      await context.addInitScript(
        ([key, value]) => localStorage.setItem(key, value),
        [THEME_STORAGE_KEY, JSON.stringify({ palette, scheme })],
      );
      const page = await context.newPage();
      for (const url of urls) {
        const errors = [];
        page.removeAllListeners('console');
        page.on('console', (message) => {
          if (message.type() === 'error') {
            errors.push(message.text().slice(0, 200));
          }
        });
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        const metrics = await page.evaluate(inspectPage);
        const combo = `${palette}-${scheme}-${width}`;
        const shot = args['no-screenshots'] ? null : `shots/${pageKey(url)}__${combo}.png`;
        if (shot) {
          // A viewport as tall as the page avoids fullPage capture artefacts with anchored popovers.
          const height = await page.evaluate(() => document.documentElement.scrollHeight);
          await page.setViewportSize({ width, height: Math.min(height, 16000) });
          await page.screenshot({ path: join(out, shot) });
          await page.setViewportSize({ width, height: 900 });
        }
        results.push({ url, palette, scheme, width, shot, consoleErrors: errors, ...metrics });
        const flags = [
          metrics.scrollWidth > metrics.width ? `overflow ${metrics.scrollWidth}px` : '',
          metrics.contrast.length ? `${metrics.contrast.length} contrast` : '',
          errors.length ? `${errors.length} console errors` : '',
        ].filter(Boolean);
        console.log(`${combo} ${pageKey(url)} ${flags.join(', ') || 'ok'}`);
      }
      await context.close();
    }
  }
}
await browser.close();

const brokenLinks = await linkStatus([...urls, ...(crawl.external ?? [])]);
writeFileSync(
  join(out, 'report.json'),
  `${JSON.stringify({ base: base.href, brokenLinks, results }, null, 2)}\n`,
);

const rows = results
  .filter((r) => r.scrollWidth > r.width || r.contrast.length || r.consoleErrors.length)
  .map(
    (r) =>
      `| ${pageKey(r.url)} | ${r.palette}-${r.scheme} | ${r.width} | ${r.scrollWidth > r.width ? r.scrollWidth : ''} | ${r.overflow[0] ?? ''} | ${r.contrast
        .map((c) => `${c.ratio}:1 ${c.example}`)
        .slice(0, 2)
        .join('<br>')} | ${r.consoleErrors.length || ''} |`,
  );
const small = new Map();
for (const r of results) {
  for (const s of r.smallText) {
    small.set(s.size, s.example);
  }
}
writeFileSync(
  join(out, 'summary.md'),
  [
    `# Docs site audit: ${base.href}`,
    '',
    `${urls.length} pages × ${palettes.length} palettes × ${schemes.length} schemes × widths ${widths.join(', ')}.`,
    '',
    '## Broken links',
    '',
    ...(brokenLinks.length ? brokenLinks.map((l) => `- ${l.status} ${l.url}`) : ['None.']),
    '',
    '## Pages with overflow, contrast failures or console errors',
    '',
    '| Page | Theme | Width | Scroll width | First overflowing element | Contrast failures | Console errors |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
    '## Text below 13px',
    '',
    ...[...small.entries()].map(([size, example]) => `- ${size}: ${example}`),
    '',
  ].join('\n'),
);

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const cells = (r) =>
  r.shot
    ? `<figure><a href="${r.shot}"><img loading="lazy" src="${r.shot}" width="${r.width < 768 ? 120 : 240}"></a><figcaption>${r.palette}-${r.scheme} ${r.width}</figcaption></figure>`
    : '';
const sheet = urls
  .map(
    (url) =>
      `<section><h2>${escapeHtml(pageKey(url))}</h2><div>${results
        .filter((r) => r.url === url)
        .map(cells)
        .join('')}</div></section>`,
  )
  .join('\n');
writeFileSync(
  join(out, 'index.html'),
  `<!doctype html><meta charset="utf-8"><title>Docs site audit</title><style>body{font:14px system-ui;margin:24px}section div{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}figure{margin:0}img{border:1px solid #ccc;display:block;object-fit:cover;object-position:top;height:320px}figcaption{font-size:12px}</style><h1>Docs site audit</h1>${sheet}`,
);
console.log(`Wrote ${join(out, 'summary.md')}, report.json and index.html`);
