#!/usr/bin/env node
// Checks that knob-style controls sit on whole pixels, so a knob is centred in its track at any
// screen density. jsdom has no layout, so this runs in Chromium against the built docs.
// Usage: node scripts/controlGeometry.mjs [--base http://localhost:4600/] [--executable PATH]
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const THEME_STORAGE_KEY = 'ui-docs-theme';
const PALETTES = ['generic', 'budget', 'traffic', 'roadsign'];
const STYLES = ['default', 'tactile'];
const PAGES = [
  'components/switch/',
  'components/radio/',
  'components/checkbox/',
  'components/range/',
  'components/segmented-control/',
];
// Vertical edges of these controls must be whole CSS pixels; with them, every edge also lands on a
// device pixel at 1×, 2× and 3×, and the gap above a knob equals the gap below it.
const CONTROLS =
  '[data-example-preview] :is(.toggle, .radio, .checkbox, .range, .segmented-track, .segmented-track > .btn)';

function parseCliArgs() {
  const { values } = parseArgs({
    options: {
      base: { type: 'string', default: 'http://localhost:4600/' },
      executable: { type: 'string' },
    },
  });
  return {
    base: new URL(values.base.endsWith('/') ? values.base : `${values.base}/`),
    executable: values.executable,
  };
}

// Runs in the page. Returns one problem per control edge that is not a whole pixel, and per
// switch whose knob is not centred.
function measureControls(selector) {
  const isWhole = (value) => Math.abs(value - Math.round(value)) < 0.01;
  const pixels = (text) => Number.parseFloat(text) || 0;
  const problems = [];
  for (const element of document.querySelectorAll(selector)) {
    const style = getComputedStyle(element);
    const name = `${element.tagName.toLowerCase()}.${[...element.classList].join('.')}`;
    const edges = {
      height: element.getBoundingClientRect().height,
      'padding-top': pixels(style.paddingTop),
      'padding-bottom': pixels(style.paddingBottom),
      'border-top': pixels(style.borderTopWidth),
      'border-bottom': pixels(style.borderBottomWidth),
    };
    for (const [edge, value] of Object.entries(edges)) {
      if (!isWhole(value)) {
        problems.push(`${name}: ${edge} is ${value}px`);
      }
    }
    if (element.classList.contains('toggle')) {
      const knob = pixels(getComputedStyle(element, '::before').height);
      const above = edges['border-top'] + edges['padding-top'];
      const below = edges.height - above - knob;
      if (Math.abs(above - below) > 0.01) {
        problems.push(`${name}: knob has ${above}px above and ${below}px below`);
      }
    }
  }
  return problems;
}

async function checkCombination(browser, config, palette, style) {
  const context = await browser.newContext();
  const choice = { palette, scheme: 'light' };
  if (style === 'tactile') {
    choice.style = 'tactile';
  }
  await context.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [THEME_STORAGE_KEY, JSON.stringify(choice)],
  );
  const page = await context.newPage();
  const problems = [];
  for (const path of PAGES) {
    await page.goto(new URL(path, config.base).href, { waitUntil: 'networkidle' });
    const found = await page.evaluate(measureControls, CONTROLS);
    problems.push(...found.map((problem) => `${palette} ${style} /${path}: ${problem}`));
  }
  await context.close();
  return problems;
}

async function main() {
  const config = parseCliArgs();
  const browser = await chromium.launch({ executablePath: config.executable });
  const problems = [];
  for (const palette of PALETTES) {
    for (const style of STYLES) {
      problems.push(...(await checkCombination(browser, config, palette, style)));
    }
  }
  await browser.close();
  const unique = [...new Set(problems)];
  if (unique.length > 0) {
    console.error(`${unique.length} control edges are off the pixel grid:\n${unique.join('\n')}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Control geometry: ${PALETTES.length * STYLES.length * PAGES.length} pages checked.`);
}

await main();
