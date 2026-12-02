#!/usr/bin/env node
// Renders every action and form control from the docs examples in rest, hover, focus and
// pressed states, measures them and writes a side-by-side gallery. Disabled, loading and
// error states are picked up from the examples that already show them.
// Usage: node .agents/skills/component-states-gallery/scripts/states.mjs [--base URL]
//   [--out DIR] [--palette generic] [--scheme light] [--pages /components/button/,...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const CONTROL_SELECTORS = [
  'button',
  'a.btn',
  'input:not([type=hidden])',
  'select',
  'textarea',
  '[role=switch]',
  '[role=combobox]',
  '[role=tab]',
]
  .map((selector) => `[data-example-preview] ${selector}`)
  .join(',');

function parseCliArgs() {
  const { values } = parseArgs({
    options: {
      base: { type: 'string', default: 'http://localhost:4600/' },
      out: { type: 'string', default: 'review-output/component-states-gallery' },
      palette: { type: 'string', default: 'generic' },
      scheme: { type: 'string', default: 'light' },
      pages: { type: 'string' },
    },
  });
  const base = new URL(values.base.endsWith('/') ? values.base : `${values.base}/`);
  return {
    base,
    outDir: resolve(values.out),
    palette: values.palette,
    scheme: values.scheme,
    pages: values.pages?.split(',').map((path) => path.trim()),
  };
}

// Runs inside the browser via handle.evaluate(describeControl).
function describeControl(element) {
  let drawn = element;
  while (Number(getComputedStyle(drawn).opacity) === 0 && drawn.parentElement) {
    drawn = drawn.parentElement;
  }
  const style = getComputedStyle(drawn);
  const elementStyle = getComputedStyle(element);
  const rect = drawn.getBoundingClientRect();
  return {
    tag: element.tagName.toLowerCase(),
    type: element.getAttribute('type') ?? element.getAttribute('role') ?? '',
    classes: [...element.classList].join(' '),
    ariaLabel: element.getAttribute('aria-label'),
    labelText: element.labels?.[0]?.textContent ?? null,
    placeholder: element.getAttribute('placeholder'),
    textContent: element.textContent,
    isSelector: element.matches('input[type=checkbox], input[type=radio], .toggle'),
    cssSizeVar: style.getPropertyValue('--size'),
    disabled: element.matches(':disabled, [aria-disabled=true]'),
    busy: element.getAttribute('aria-busy') === 'true',
    invalid: element.getAttribute('aria-invalid') === 'true',
    height: Math.round(rect.height),
    width: Math.round(rect.width),
    radius: style.borderTopLeftRadius,
    paddingX: style.paddingLeft,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    outline: `${style.outlineStyle} ${style.outlineWidth} ${style.outlineOffset}`,
    boxShadow: style.boxShadow === 'none' ? 'none' : 'set',
    background: style.backgroundColor,
    color: style.color,
    borderColor: style.borderTopColor,
    cursor: elementStyle.pointerEvents === 'none' ? 'none' : elementStyle.cursor,
    transition: style.transitionProperty,
  };
}

function normalizeControlInfo(raw) {
  const rawLabel = raw.ariaLabel ?? raw.labelText ?? raw.placeholder ?? raw.textContent ?? '';
  const sizeSteps = raw.isSelector
    ? { 4: 'xs', 5: 'sm', 6: 'md', 7: 'lg', 8: 'xl' }
    : { 6: 'xs', 8: 'sm', 10: 'md', 12: 'lg', 14: 'xl' };
  const step = raw.cssSizeVar.match(/\*\s*(\d+)\s*\)?\s*$/)?.[1];
  const classSize = raw.classes
    .split(' ')
    .find((name) => /-(xs|sm|md|lg|xl)$/.test(name))
    ?.replace(/^.*-/, '');
  return {
    tag: raw.tag,
    type: raw.type,
    classes: raw.classes,
    label: rawLabel.trim().replace(/\s+/g, ' ').slice(0, 40),
    size: sizeSteps[step] ?? classSize ?? 'md',
    disabled: raw.disabled,
    busy: raw.busy,
    invalid: raw.invalid,
    height: raw.height,
    width: raw.width,
    radius: raw.radius,
    paddingX: raw.paddingX,
    fontSize: raw.fontSize,
    fontWeight: raw.fontWeight,
    outline: raw.outline,
    boxShadow: raw.boxShadow,
    background: raw.background,
    color: raw.color,
    borderColor: raw.borderColor,
    cursor: raw.cursor,
    transition: raw.transition,
  };
}

async function discoverComponentPaths(page, base) {
  await page.goto(base.href, { waitUntil: 'networkidle' });
  const paths = await page.$$eval('a[href]', (links) =>
    [...new Set(links.map((link) => new URL(link.href).pathname))].filter((path) =>
      /\/components\//.test(path),
    ),
  );
  return paths.map((path) => path.slice(base.pathname.length - 1));
}

async function captureClip(page, handle, filePath) {
  // Let state transitions finish so the capture shows the settled style.
  await page.waitForTimeout(300);
  const box = await handle.boundingBox();
  if (!box) {
    return false;
  }
  await page.screenshot({
    path: filePath,
    clip: {
      x: Math.max(box.x - 8, 0),
      y: Math.max(box.y - 8, 0),
      width: box.width + 16,
      height: box.height + 16,
    },
  });
  return true;
}

async function measureInteractiveStates(page, handle, info, takeShot) {
  await handle.hover();
  await takeShot('hover');
  const hover = normalizeControlInfo(await handle.evaluate(describeControl));
  await page.mouse.move(0, 0);
  await page.keyboard.press('Escape');
  await handle.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  const focus = normalizeControlInfo(await handle.evaluate(describeControl));
  await takeShot('focus');
  await page.keyboard.press('Escape');
  await handle.evaluate((element) => element.blur());
  return {
    hoverChanges: Object.keys(hover).filter(
      (prop) => hover[prop] !== info[prop] && prop !== 'transition',
    ),
    focusVisible: focus.outline !== info.outline || focus.boxShadow !== info.boxShadow,
    focusShift: focus.height !== info.height || focus.width !== info.width,
  };
}

async function inspectControl(page, handle, path, index, outDir) {
  const info = normalizeControlInfo(await handle.evaluate(describeControl));
  const key = `${path.replaceAll('/', '_').replace(/^_|_$/g, '')}-${index}`;
  const shots = {};
  await handle.scrollIntoViewIfNeeded();

  const takeShot = async (state) => {
    const relativePath = `shots/${key}-${state}.png`;
    if (await captureClip(page, handle, join(outDir, relativePath))) {
      shots[state] = relativePath;
    }
  };

  await page.mouse.move(0, 0);
  await takeShot('rest');
  const interaction = info.disabled
    ? {}
    : await measureInteractiveStates(page, handle, info, takeShot);
  return { path, key, shots, ...info, ...interaction };
}

function collectGroupSizeFindings(size, members) {
  const findings = [];
  const inline = members.filter(
    (item) =>
      !/checkbox|radio|switch|range|color|file/.test(`${item.type} ${item.classes}`) &&
      item.tag !== 'textarea',
  );
  const heights = new Map();
  for (const item of inline) {
    const label = `${item.tag}${item.type ? `[${item.type}]` : ''} "${item.label}" (${item.path})`;
    heights.set(item.height, [...(heights.get(item.height) ?? []), label]);
  }
  if (heights.size > 1) {
    const summary = [...heights]
      .map(([height, list]) => `${height}px × ${list.length} e.g. ${list[0]}`)
      .join('; ');
    findings.push(`Size ${size}: ${heights.size} different heights: ${summary}`);
  }
  const radii = new Map();
  for (const item of inline.filter((member) => !member.classes.includes('btn-circle'))) {
    radii.set(item.radius, [...(radii.get(item.radius) ?? []), item.label]);
  }
  if (radii.size > 1) {
    const summary = [...radii].map(([radius, list]) => `${radius} × ${list.length}`).join(', ');
    findings.push(`Size ${size}: ${radii.size} corner radii: ${summary}`);
  }
  return findings;
}

function collectSizeFindings(controls) {
  const bySize = new Map();
  for (const control of controls) {
    bySize.set(control.size, [...(bySize.get(control.size) ?? []), control]);
  }
  return [...bySize].flatMap(([size, members]) => collectGroupSizeFindings(size, members));
}

function collectInteractionFindings(controls) {
  const findings = [];
  for (const control of controls.filter((item) => !item.disabled)) {
    if (control.focusVisible === false) {
      findings.push(`No visible focus change: ${control.tag} "${control.label}" (${control.path})`);
    }
    if (control.focusShift) {
      findings.push(`Focus changes the size: ${control.tag} "${control.label}" (${control.path})`);
    }
    if (control.tag === 'button' && control.hoverChanges?.length === 0) {
      findings.push(`No hover feedback: button "${control.label}" (${control.path})`);
    }
    if (/\ball\b/.test(control.transition)) {
      findings.push(`transition: all on ${control.tag} "${control.label}" (${control.path})`);
    }
  }
  for (const control of controls.filter((item) => item.disabled && item.cursor === 'pointer')) {
    findings.push(
      `Disabled control keeps the pointer cursor: ${control.tag} "${control.label}" (${control.path})`,
    );
  }
  return findings;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

function renderGalleryRow(control) {
  const typeTag = control.type ? `[${escapeHtml(control.type)}]` : '';
  const badges = [
    control.disabled ? ' · disabled' : '',
    control.busy ? ' · busy' : '',
    control.invalid ? ' · invalid' : '',
  ].join('');
  const shotCells = ['rest', 'hover', 'focus']
    .map((state) => `<td>${control.shots[state] ? `<img src="${control.shots[state]}">` : ''}</td>`)
    .join('');
  return `<tr><td>${escapeHtml(control.path)}<br><b>${control.tag}${typeTag}</b> ${escapeHtml(control.label)}<br><small>${control.size} · ${control.height}px · r ${escapeHtml(control.radius)} · ${control.fontSize}${badges}</small></td>${shotCells}</tr>`;
}

function writeReports(outDir, config, paths, controls, findings) {
  writeFileSync(join(outDir, 'controls.json'), `${JSON.stringify(controls, null, 2)}\n`);
  writeFileSync(
    join(outDir, 'summary.md'),
    [
      `# Component states (${config.palette}-${config.scheme})`,
      '',
      `${controls.length} controls on ${paths.length} pages.`,
      '',
      ...[...new Set(findings)].map((finding) => `- ${finding}`),
      '',
    ].join('\n'),
  );
  const sortedRows = controls
    .toSorted((left, right) => left.size.localeCompare(right.size) || left.height - right.height)
    .map(renderGalleryRow)
    .join('');
  writeFileSync(
    join(outDir, 'index.html'),
    `<!doctype html><meta charset="utf-8"><title>Component states</title><style>body{font:13px system-ui;margin:24px}td{padding:6px 12px;border-bottom:1px solid #ddd;vertical-align:middle}img{display:block;max-width:360px}</style><h1>Component states</h1><table><tr><th>Control</th><th>Rest</th><th>Hover</th><th>Focus</th></tr>${sortedRows}</table>`,
  );
}

async function main() {
  const config = parseCliArgs();
  mkdirSync(join(config.outDir, 'shots'), { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    colorScheme: config.scheme,
  });
  await context.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    ['ui-docs-theme', JSON.stringify({ palette: config.palette, scheme: config.scheme })],
  );
  const page = await context.newPage();
  const paths = config.pages ?? (await discoverComponentPaths(page, config.base));

  const controls = [];
  for (const path of paths) {
    await page.goto(new URL(path.replace(/^\//, ''), config.base).href, {
      waitUntil: 'networkidle',
    });
    const handles = await page.$$(CONTROL_SELECTORS);
    for (const [index, handle] of handles.entries()) {
      if (await handle.isVisible()) {
        controls.push(await inspectControl(page, handle, path, index, config.outDir));
      }
    }
    console.log(`${path}: ${handles.length} controls`);
  }
  await browser.close();

  const findings = [...collectSizeFindings(controls), ...collectInteractionFindings(controls)];
  writeReports(config.outDir, config, paths, controls, findings);
  console.log(`Wrote ${join(config.outDir, 'summary.md')} and index.html`);
}

await main();
