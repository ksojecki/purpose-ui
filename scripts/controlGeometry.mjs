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
const FOCUS_PAGES = [
  'components/button/',
  'components/carousel/',
  'components/dock/',
  'components/filter-row/',
  'components/input/',
  'components/side-nav/',
  'components/table/',
  'components/tabs/',
];
// Vertical edges of these controls must be whole CSS pixels; with them, every edge also lands on a
// device pixel at 1×, 2× and 3×, and the gap above a knob equals the gap below it.
const CONTROLS =
  '[data-example-preview] :is(.toggle, .radio, .checkbox, .range, .segmented-track, .segmented-track > .btn)';
const FOCUSABLE =
  '[data-example-preview] :is(button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])):not(:disabled)';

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

// Runs in the page. Focuses each visible Tab stop with `:focus-visible` and collects its painted
// focus ring bounds alongside every clipping ancestor's inner clip box.
function collectFocusRings(selector) {
  const clipping = new Set(['hidden', 'clip', 'scroll', 'auto']);
  const entries = [];

  for (const element of document.querySelectorAll(selector)) {
    if (element.getClientRects().length === 0) {
      continue;
    }
    element.focus({ focusVisible: true, preventScroll: true });
    const wrapper = element.closest('.input, .select, .textarea');
    const target = wrapper && getComputedStyle(element).outlineStyle === 'none' ? wrapper : element;
    const style = getComputedStyle(target);
    if (document.activeElement !== element || style.outlineStyle === 'none') {
      continue;
    }
    const rect = target.getBoundingClientRect();
    const clips = [];
    for (
      let node = target.parentElement;
      node !== document.documentElement;
      node = node.parentElement
    ) {
      const nodeStyle = getComputedStyle(node);
      const clipsX = clipping.has(nodeStyle.overflowX);
      const clipsY = clipping.has(nodeStyle.overflowY);
      if (clipsX || clipsY) {
        const box = node.getBoundingClientRect();
        clips.push({
          name: `${node.tagName.toLowerCase()}.${[...node.classList].slice(0, 3).join('.')}`,
          clipsX,
          clipsY,
          left: box.left + Number.parseFloat(nodeStyle.borderLeftWidth),
          right: box.right - Number.parseFloat(nodeStyle.borderRightWidth),
          top: box.top + Number.parseFloat(nodeStyle.borderTopWidth),
          bottom: box.bottom - Number.parseFloat(nodeStyle.borderBottomWidth),
        });
      }
    }
    entries.push({
      name: `${target.tagName.toLowerCase()}.${[...target.classList].slice(0, 3).join('.')}`,
      outset: Math.max(
        0,
        Number.parseFloat(style.outlineWidth) + Number.parseFloat(style.outlineOffset),
      ),
      rect: { top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left },
      clips,
    });
  }

  return entries;
}

function findClippedEdges(entry, clip) {
  const { rect, outset, name } = entry;
  const visible =
    rect.left >= clip.left - 0.5 &&
    rect.right <= clip.right + 0.5 &&
    rect.top >= clip.top - 0.5 &&
    rect.bottom <= clip.bottom + 0.5;
  if (!visible || outset <= 0) {
    return [];
  }
  const edges = [
    { active: clip.clipsX, label: 'left', overflow: clip.left - (rect.left - outset) },
    { active: clip.clipsX, label: 'right', overflow: rect.right + outset - clip.right },
    { active: clip.clipsY, label: 'top', overflow: clip.top - (rect.top - outset) },
    { active: clip.clipsY, label: 'bottom', overflow: rect.bottom + outset - clip.bottom },
  ];
  return edges
    .filter((edge) => edge.active && edge.overflow > 0.5)
    .map(
      (edge) =>
        `${name}: ${edge.label} focus ring clipped by ${edge.overflow.toFixed(1)}px inside ${clip.name}`,
    );
}

function checkFocusRingEntries(entries) {
  if (entries.length === 0) {
    return ['no focusable elements with a visible focus ring were measured'];
  }
  return entries.flatMap((entry) => entry.clips.flatMap((clip) => findClippedEdges(entry, clip)));
}

async function measurePage(context, config, palette, style, path) {
  const page = await context.newPage();
  await page.goto(new URL(path, config.base).href, { waitUntil: 'networkidle' });
  const found = await page.evaluate(measureControls, CONTROLS);
  await page.close();
  return found.map((problem) => `${palette} ${style} /${path}: ${problem}`);
}

async function measureFocusPage(context, config, style, path) {
  const page = await context.newPage();
  await page.goto(new URL(path, config.base).href, { waitUntil: 'networkidle' });
  // Enter keyboard focus modality so programmatic focus() triggers :focus-visible in Chromium.
  await page.keyboard.press('Tab');
  const entries = await page.evaluate(collectFocusRings, FOCUSABLE);
  await page.close();
  return checkFocusRingEntries(entries).map((problem) => `generic ${style} /${path}: ${problem}`);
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
  const focusProblems =
    palette === 'generic'
      ? await Promise.all(FOCUS_PAGES.map((path) => measureFocusPage(context, config, style, path)))
      : [];
  await context.close();
  return [...pageProblems.flat(), ...focusProblems.flat()];
}

function reportProblems(problems) {
  const unique = [...new Set(problems)];
  if (unique.length > 0) {
    process.stderr.write(
      `${unique.length} geometry/focus-ring issue(s) found:\n${unique.join('\n')}\n`,
    );
    process.exitCode = 1;
    return;
  }
  const pageCount = PALETTES.length * STYLES.length * PAGES.length;
  const focusPageCount = STYLES.length * FOCUS_PAGES.length;
  process.stdout.write(
    `Control geometry: ${pageCount} pages checked; focus rings: ${focusPageCount} pages checked.\n`,
  );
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
