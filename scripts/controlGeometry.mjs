#!/usr/bin/env node
// Checks that knob-style controls sit on whole pixels, so a knob is centred in its track at any
// screen density. jsdom has no layout, so this runs in Chromium against the built docs.
// Usage: node scripts/controlGeometry.mjs [--base http://localhost:4600/] [--executable PATH]
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const THEME_STORAGE_KEY = 'ui-docs-theme';
const PALETTES = ['generic', 'ocean', 'forest', 'ember'];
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

// Runs in the page, so it cannot use helpers from this module. Returns one problem per control
// edge that is not a whole pixel, and per switch whose knob is not centred.
function measureControls(selector) {
  const problems = [];
  for (const element of document.querySelectorAll(selector)) {
    const style = getComputedStyle(element);
    const name = `${element.tagName.toLowerCase()}.${[...element.classList].join('.')}`;
    const edges = {
      height: element.getBoundingClientRect().height,
      'padding-top': Number.parseFloat(style.paddingTop),
      'padding-bottom': Number.parseFloat(style.paddingBottom),
      'border-top': Number.parseFloat(style.borderTopWidth),
      'border-bottom': Number.parseFloat(style.borderBottomWidth),
    };
    for (const [edge, value] of Object.entries(edges)) {
      if (!(Math.abs(value - Math.round(value)) < 0.01)) {
        problems.push(`${name}: ${edge} is ${value}px`);
      }
    }
    if (element.classList.contains('toggle')) {
      const knob = Number.parseFloat(getComputedStyle(element, '::before').height) || 0;
      const above = edges['border-top'] + edges['padding-top'];
      const below = edges.height - above - knob;
      if (Math.abs(above - below) > 0.01) {
        problems.push(`${name}: knob has ${above}px above and ${below}px below`);
      }
    }
  }
  return problems;
}

async function measurePage(context, config, palette, style, path) {
  const page = await context.newPage();
  await page.goto(new URL(path, config.base).href, { waitUntil: 'networkidle' });
  const found = await page.evaluate(measureControls, CONTROLS);
  await page.close();
  return found.map((problem) => `${palette} ${style} /${path}: ${problem}`);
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
  const pageProblems = await Promise.all(
    PAGES.map((path) => measurePage(context, config, palette, style, path)),
  );
  await context.close();
  return pageProblems.flat();
}

function reportProblems(problems) {
  const unique = [...new Set(problems)];
  if (unique.length > 0) {
    process.stderr.write(
      `${unique.length} control edges are off the pixel grid:\n${unique.join('\n')}\n`,
    );
    process.exitCode = 1;
    return;
  }
  const pageCount = PALETTES.length * STYLES.length * PAGES.length;
  process.stdout.write(`Control geometry: ${pageCount} pages checked.\n`);
}

async function main() {
  const config = parseCliArgs();
  const browser = await chromium.launch({ executablePath: config.executable });
  const combinations = PALETTES.flatMap((palette) => STYLES.map((style) => ({ palette, style })));
  const results = await Promise.all(
    combinations.map(({ palette, style }) => checkCombination(browser, config, palette, style)),
  );
  await browser.close();
  reportProblems(results.flat());
}

await main();
