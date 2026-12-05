#!/usr/bin/env node
// Captures the same docs elements in every palette, scheme and style combination you ask for,
// optionally before and after injecting a CSS file, and writes a contact sheet to compare them.
// Usage: node .agents/skills/tactile-style/scripts/compare.mjs --pages /components/switch/
//   [--base http://localhost:4600/] [--selector "[data-example-preview]"] [--count 1]
//   [--palettes budget] [--schemes light,dark] [--styles default,tactile]
//   [--inject mockup.css] [--scale 3] [--out review-output/tactile-style]
//   [--executable /usr/bin/google-chrome] when Playwright's Chromium is not installed
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const THEME_STORAGE_KEY = 'ui-docs-theme';

function list(text) {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseCliArgs() {
  const { values } = parseArgs({
    options: {
      base: { type: 'string', default: 'http://localhost:4600/' },
      pages: { type: 'string', default: '/theming/' },
      selector: { type: 'string', default: '[data-example-preview]' },
      count: { type: 'string', default: '1' },
      palettes: { type: 'string', default: 'budget' },
      schemes: { type: 'string', default: 'light,dark' },
      styles: { type: 'string', default: 'default,tactile' },
      inject: { type: 'string' },
      scale: { type: 'string', default: '3' },
      width: { type: 'string', default: '900' },
      out: { type: 'string', default: 'review-output/tactile-style' },
      executable: { type: 'string' },
    },
  });
  return {
    base: new URL(values.base.endsWith('/') ? values.base : `${values.base}/`),
    pages: list(values.pages),
    selector: values.selector,
    count: Number(values.count),
    palettes: list(values.palettes),
    schemes: list(values.schemes),
    styles: list(values.styles),
    injectedCss: values.inject ? readFileSync(resolve(values.inject), 'utf8') : undefined,
    scale: Number(values.scale),
    width: Number(values.width),
    outDir: resolve(values.out),
    executable: values.executable,
  };
}

function combinations(config) {
  return config.palettes.flatMap((palette) =>
    config.schemes.flatMap((scheme) => config.styles.map((style) => ({ palette, scheme, style }))),
  );
}

function slug(text) {
  return text.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '-') || 'home';
}

async function openThemedPage(browser, config, combo) {
  const context = await browser.newContext({
    viewport: { width: config.width, height: 900 },
    deviceScaleFactor: config.scale,
    colorScheme: combo.scheme,
  });
  // The docs theme menu reads this entry before first paint; `style` is omitted for Default.
  const choice = { palette: combo.palette, scheme: combo.scheme };
  if (combo.style === 'tactile') {
    choice.style = 'tactile';
  }
  await context.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [THEME_STORAGE_KEY, JSON.stringify(choice)],
  );
  return context.newPage();
}

async function captureVariant(page, config, pagePath, file) {
  const shots = [];
  const targets = page.locator(config.selector);
  const total = Math.min(await targets.count(), config.count);
  for (let index = 0; index < total; index++) {
    const path = `${file}-${index}.png`;
    await targets.nth(index).screenshot({ path, animations: 'disabled' });
    shots.push(path);
  }
  if (total === 0) {
    console.warn(`No match for ${config.selector} on ${pagePath}`);
  }
  return shots;
}

async function captureCombo(browser, config, combo) {
  const page = await openThemedPage(browser, config, combo);
  const rows = [];
  for (const pagePath of config.pages) {
    await page.goto(new URL(pagePath.replace(/^\//, ''), config.base).href, {
      waitUntil: 'networkidle',
    });
    const name = `${slug(pagePath)}-${combo.palette}-${combo.scheme}-${combo.style}`;
    const before = await captureVariant(
      page,
      config,
      pagePath,
      join(config.outDir, `${name}-before`),
    );
    let after = [];
    if (config.injectedCss !== undefined) {
      await page.addStyleTag({ content: config.injectedCss });
      await page.waitForTimeout(200);
      after = await captureVariant(page, config, pagePath, join(config.outDir, `${name}-after`));
    }
    rows.push({ pagePath, combo, before, after });
  }
  await page.context().close();
  return rows;
}

function image(path) {
  return `<img src="${path.split('/').pop()}" />`;
}

function contactSheet(rows) {
  const body = rows
    .map(({ pagePath, combo, before, after }) => {
      const label = `${pagePath} · ${combo.palette} · ${combo.scheme} · ${combo.style}`;
      const cells =
        after.length > 0
          ? `<div><p>before</p>${before.map(image).join('')}</div><div><p>after</p>${after.map(image).join('')}</div>`
          : `<div>${before.map(image).join('')}</div>`;
      return `<section><h2>${label}</h2><div class="row">${cells}</div></section>`;
    })
    .join('\n');
  return `<!doctype html><meta charset="utf-8"><title>Style comparison</title>
<style>body{font:14px system-ui;background:#777;color:#fff;margin:16px}section{margin-bottom:24px}
.row{display:flex;gap:16px;align-items:flex-start}img{display:block;max-width:100%;margin-bottom:8px;background:#fff}
h2{font-size:14px}p{margin:0 0 4px}</style>${body}`;
}

async function main() {
  const config = parseCliArgs();
  mkdirSync(config.outDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: config.executable });
  const rows = [];
  for (const combo of combinations(config)) {
    rows.push(...(await captureCombo(browser, config, combo)));
  }
  await browser.close();
  const sheet = join(config.outDir, 'index.html');
  writeFileSync(sheet, contactSheet(rows));
  console.log(`Wrote ${rows.length} rows to ${sheet}`);
}

await main();
