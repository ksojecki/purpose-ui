#!/usr/bin/env node
// Crawls the docs site and checks every page in every palette, scheme and width.
// Usage: node .agents/skills/docs-site-audit/scripts/audit.mjs [--base URL] [--out DIR]
//   [--widths 375,1280] [--palettes generic,budget,traffic,roadsign] [--schemes light,dark]
//   [--pages /,/getting-started/] [--no-screenshots]
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { pageKey, writeAuditReports } from './report.mjs';

// Must match the key and shape in docs/src/app/theme/themeChoice.ts.
const THEME_STORAGE_KEY = 'ui-docs-theme';
const PAGE_INSPECT_SCRIPT = join(import.meta.dirname, 'page-inspect.js');

function splitList(value) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseCliArgs() {
  const { values } = parseArgs({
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
  return {
    base: new URL(values.base.endsWith('/') ? values.base : `${values.base}/`),
    outDir: resolve(values.out),
    widths: splitList(values.widths).map(Number),
    palettes: splitList(values.palettes),
    schemes: splitList(values.schemes),
    pages: values.pages ? splitList(values.pages) : undefined,
    noScreenshots: values['no-screenshots'],
  };
}

async function crawlSite(page, base, explicitPages) {
  if (explicitPages) {
    const urls = explicitPages.map((path) => new URL(path.replace(/^\//, ''), base).href);
    return { urls, externalUrls: [] };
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
  return { urls: [...seen], externalUrls: [...external] };
}

async function findBrokenLinks(urls) {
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

function compositeOver(top, bottom) {
  return {
    r: top.r * top.a + bottom.r * (1 - top.a),
    g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a),
    a: 1,
  };
}

function linearChannel(value) {
  const scaled = value / 255;
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance({ r, g, b }) {
  return 0.2126 * linearChannel(r) + 0.7152 * linearChannel(g) + 0.0722 * linearChannel(b);
}

function contrastRatio(first, second) {
  const [light, dark] = [relativeLuminance(first), relativeLuminance(second)].toSorted(
    (left, right) => right - left,
  );
  return (light + 0.05) / (dark + 0.05);
}

function analyzeTextSamples({ samples, unknownBackground }) {
  const contrast = new Map();
  const smallText = new Map();

  for (const sample of samples) {
    if (sample.fontSize < 13) {
      const key = `${sample.fontSize}px ${sample.tag}`;
      smallText.set(key, smallText.get(key) ?? sample.description);
    }
    if (!sample.bgLayers) {
      continue;
    }
    const background = sample.bgLayers.reduceRight((below, layer) => compositeOver(layer, below), {
      r: 255,
      g: 255,
      b: 255,
      a: 1,
    });
    const foreground = compositeOver(sample.fg, background);
    const isLarge = sample.fontSize >= 24 || (sample.fontSize >= 18.66 && sample.fontWeight >= 700);
    const required = isLarge ? 3 : 4.5;
    const value = contrastRatio(foreground, background);
    if (value < required) {
      const key = `${sample.colorText} on ${Math.round(background.r)},${Math.round(background.g)},${Math.round(background.b)}`;
      if (!contrast.has(key)) {
        contrast.set(key, {
          ratio: Number(value.toFixed(2)),
          required,
          example: sample.description,
        });
      }
    }
  }

  return {
    contrast: [...contrast.entries()].map(([pair, detail]) => ({ pair, ...detail })),
    smallText: [...smallText.entries()].map(([size, example]) => ({ size, example })),
    unknownBackground,
  };
}

async function auditPage(page, url, combo, config) {
  const errors = [];
  page.removeAllListeners('console');
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text().slice(0, 200));
    }
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const overflowMetrics = await page.evaluate(() => globalThis.purposeUiAudit.measureOverflow());
  const rawSamples = await page.evaluate(() => globalThis.purposeUiAudit.samplePageText());
  const textMetrics = analyzeTextSamples(rawSamples);
  const label = `${combo.palette}-${combo.scheme}-${combo.width}`;
  const key = pageKey(config.base, url);
  const shot = config.noScreenshots ? null : `shots/${key}__${label}.png`;

  if (shot) {
    // A viewport as tall as the page avoids fullPage capture artefacts with anchored popovers.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: combo.width, height: Math.min(height, 16000) });
    await page.screenshot({ path: join(config.outDir, shot) });
    await page.setViewportSize({ width: combo.width, height: 900 });
  }

  const flags = [
    overflowMetrics.scrollWidth > overflowMetrics.width
      ? `overflow ${overflowMetrics.scrollWidth}px`
      : '',
    textMetrics.contrast.length > 0 ? `${textMetrics.contrast.length} contrast` : '',
    errors.length > 0 ? `${errors.length} console errors` : '',
  ].filter(Boolean);
  console.log(`${label} ${key} ${flags.join(', ') || 'ok'}`);

  return {
    url,
    ...combo,
    shot,
    consoleErrors: errors,
    ...overflowMetrics,
    ...textMetrics,
  };
}

async function auditCombo(browser, urls, combo, config) {
  const context = await browser.newContext({
    viewport: { width: combo.width, height: 900 },
    colorScheme: combo.scheme,
    isMobile: combo.width < 768,
    hasTouch: combo.width < 768,
  });
  await context.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [THEME_STORAGE_KEY, JSON.stringify({ palette: combo.palette, scheme: combo.scheme })],
  );
  await context.addInitScript({ path: PAGE_INSPECT_SCRIPT });
  const page = await context.newPage();
  const results = [];
  for (const url of urls) {
    results.push(await auditPage(page, url, combo, config));
  }
  await context.close();
  return results;
}

async function main() {
  const config = parseCliArgs();
  mkdirSync(join(config.outDir, 'shots'), { recursive: true });

  const browser = await chromium.launch();
  const crawler = await browser.newPage();
  const { urls, externalUrls } = await crawlSite(crawler, config.base, config.pages);
  await crawler.close();
  console.log(`Found ${urls.length} pages under ${config.base.href}`);

  const combos = config.palettes.flatMap((palette) =>
    config.schemes.flatMap((scheme) => config.widths.map((width) => ({ palette, scheme, width }))),
  );
  const results = [];
  for (const combo of combos) {
    results.push(...(await auditCombo(browser, urls, combo, config)));
  }
  await browser.close();

  const brokenLinks = await findBrokenLinks([...urls, ...externalUrls]);
  writeAuditReports({
    outDir: config.outDir,
    base: config.base,
    urls,
    config,
    brokenLinks,
    results,
  });
  console.log(`Wrote ${join(config.outDir, 'summary.md')}, report.json and index.html`);
}

await main();
