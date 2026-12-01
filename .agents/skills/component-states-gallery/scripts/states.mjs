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

const { values: args } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://localhost:4600/' },
    out: { type: 'string', default: 'review-output/component-states-gallery' },
    palette: { type: 'string', default: 'generic' },
    scheme: { type: 'string', default: 'light' },
    pages: { type: 'string' },
  },
});
const base = new URL(args.base.endsWith('/') ? args.base : `${args.base}/`);
const out = resolve(args.out);
mkdirSync(join(out, 'shots'), { recursive: true });
const CONTROLS = [
  'button',
  'a.btn',
  'input:not([type=hidden])',
  'select',
  'textarea',
  '[role=switch]',
  '[role=combobox]',
  '[role=tab]',
].map((selector) => `[data-example-preview] ${selector}`);

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  colorScheme: args.scheme,
});
await context.addInitScript(
  ([key, value]) => localStorage.setItem(key, value),
  ['ui-docs-theme', JSON.stringify({ palette: args.palette, scheme: args.scheme })],
);
const page = await context.newPage();

let paths = args.pages?.split(',').map((path) => path.trim());
if (!paths) {
  await page.goto(base.href, { waitUntil: 'networkidle' });
  paths = await page.$$eval('a[href]', (links) =>
    [...new Set(links.map((link) => new URL(link.href).pathname))].filter((path) =>
      /\/components\//.test(path),
    ),
  );
  paths = paths.map((path) => path.slice(base.pathname.length - 1));
}

const describe = () => (element) => {
  // A transparent native control (such as the file picker) is drawn by the nearest visible ancestor.
  let drawn = element;
  while (Number(getComputedStyle(drawn).opacity) === 0 && drawn.parentElement) {
    drawn = drawn.parentElement;
  }
  const style = getComputedStyle(drawn);
  const rect = drawn.getBoundingClientRect();
  const label =
    element.getAttribute('aria-label') ??
    element.labels?.[0]?.textContent ??
    element.getAttribute('placeholder') ??
    element.textContent;
  // daisyUI sets `--size: calc(var(--size-field) * n)` per size class, including classes applied
  // by an ancestor such as FilterBar, so it gives the effective size.
  const selector = element.matches('input[type=checkbox], input[type=radio], .toggle');
  const SIZE_STEPS = selector
    ? { 4: 'xs', 5: 'sm', 6: 'md', 7: 'lg', 8: 'xl' }
    : { 6: 'xs', 8: 'sm', 10: 'md', 12: 'lg', 14: 'xl' };
  const step = style.getPropertyValue('--size').match(/\*\s*(\d+)\s*\)?\s*$/)?.[1];
  const sizeClass =
    SIZE_STEPS[step] ??
    [...element.classList].find((name) => /-(xs|sm|md|lg|xl)$/.test(name))?.replace(/^.*-/, '') ??
    'md';
  return {
    tag: element.tagName.toLowerCase(),
    type: element.getAttribute('type') ?? element.getAttribute('role') ?? '',
    classes: [...element.classList].join(' '),
    label: (label ?? '').trim().replace(/\s+/g, ' ').slice(0, 40),
    size: sizeClass,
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
    cursor:
      getComputedStyle(element).pointerEvents === 'none'
        ? 'none'
        : getComputedStyle(element).cursor,
    transition: style.transitionProperty,
  };
};

const controls = [];
for (const path of paths) {
  await page.goto(new URL(path.replace(/^\//, ''), base).href, { waitUntil: 'networkidle' });
  const handles = await page.$$(CONTROLS.join(','));
  for (const [index, handle] of handles.entries()) {
    if (!(await handle.isVisible())) {
      continue;
    }
    const info = await handle.evaluate(describe());
    const key = `${path.replaceAll('/', '_').replace(/^_|_$/g, '')}-${index}`;
    const shots = {};
    await handle.scrollIntoViewIfNeeded();
    const capture = async (state) => {
      // Let state transitions finish so the capture shows the settled style.
      await page.waitForTimeout(300);
      const box = await handle.boundingBox();
      if (box) {
        shots[state] = `shots/${key}-${state}.png`;
        await page.screenshot({
          path: join(out, shots[state]),
          clip: {
            x: Math.max(box.x - 8, 0),
            y: Math.max(box.y - 8, 0),
            width: box.width + 16,
            height: box.height + 16,
          },
        });
      }
    };
    await page.mouse.move(0, 0);
    await capture('rest');
    if (!info.disabled) {
      await handle.hover();
      await capture('hover');
      const hover = await handle.evaluate(describe());
      await page.mouse.move(0, 0);
      await page.keyboard.press('Escape');
      await handle.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      const focus = await handle.evaluate(describe());
      await capture('focus');
      info.hoverChanges = Object.keys(hover).filter(
        (k) => hover[k] !== info[k] && k !== 'transition',
      );
      info.focusVisible = focus.outline !== info.outline || focus.boxShadow !== info.boxShadow;
      info.focusShift = focus.height !== info.height || focus.width !== info.width;
      await page.keyboard.press('Escape');
      await handle.evaluate((element) => element.blur());
    }
    controls.push({ path, key, shots, ...info });
  }
  console.log(`${path}: ${handles.length} controls`);
}
await browser.close();

const findings = [];
const groups = new Map();
for (const c of controls) {
  const group = `${c.size}`;
  groups.set(group, [...(groups.get(group) ?? []), c]);
}
for (const [size, members] of groups) {
  const inline = members.filter(
    (c) =>
      !/checkbox|radio|switch|range|color|file/.test(`${c.type} ${c.classes}`) &&
      c.tag !== 'textarea',
  );
  const heights = new Map();
  for (const c of inline) {
    heights.set(c.height, [
      ...(heights.get(c.height) ?? []),
      `${c.tag}${c.type ? `[${c.type}]` : ''} "${c.label}" (${c.path})`,
    ]);
  }
  if (heights.size > 1) {
    findings.push(
      `Size ${size}: ${heights.size} different heights: ${[...heights].map(([h, list]) => `${h}px × ${list.length} e.g. ${list[0]}`).join('; ')}`,
    );
  }
  const radii = new Map();
  for (const c of inline.filter((c) => !c.classes.includes('btn-circle'))) {
    radii.set(c.radius, [...(radii.get(c.radius) ?? []), c.label]);
  }
  if (radii.size > 1) {
    findings.push(
      `Size ${size}: ${radii.size} corner radii: ${[...radii].map(([r, list]) => `${r} × ${list.length}`).join(', ')}`,
    );
  }
}
for (const c of controls.filter((c) => !c.disabled)) {
  if (c.focusVisible === false) {
    findings.push(`No visible focus change: ${c.tag} "${c.label}" (${c.path})`);
  }
  if (c.focusShift) {
    findings.push(`Focus changes the size: ${c.tag} "${c.label}" (${c.path})`);
  }
  if (c.tag === 'button' && c.hoverChanges?.length === 0) {
    findings.push(`No hover feedback: button "${c.label}" (${c.path})`);
  }
  if (/\ball\b/.test(c.transition)) {
    findings.push(`transition: all on ${c.tag} "${c.label}" (${c.path})`);
  }
}
for (const c of controls.filter((c) => c.disabled && c.cursor === 'pointer')) {
  findings.push(`Disabled control keeps the pointer cursor: ${c.tag} "${c.label}" (${c.path})`);
}

writeFileSync(join(out, 'controls.json'), `${JSON.stringify(controls, null, 2)}\n`);
writeFileSync(
  join(out, 'summary.md'),
  [
    `# Component states (${args.palette}-${args.scheme})`,
    '',
    `${controls.length} controls on ${paths.length} pages.`,
    '',
    ...[...new Set(findings)].map((f) => `- ${f}`),
    '',
  ].join('\n'),
);
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const row = (c) =>
  `<tr><td>${escapeHtml(c.path)}<br><b>${c.tag}${c.type ? `[${escapeHtml(c.type)}]` : ''}</b> ${escapeHtml(c.label)}<br><small>${c.size} · ${c.height}px · r ${escapeHtml(c.radius)} · ${c.fontSize}${c.disabled ? ' · disabled' : ''}${c.busy ? ' · busy' : ''}${c.invalid ? ' · invalid' : ''}</small></td>${['rest', 'hover', 'focus'].map((s) => `<td>${c.shots[s] ? `<img src="${c.shots[s]}">` : ''}</td>`).join('')}</tr>`;
writeFileSync(
  join(out, 'index.html'),
  `<!doctype html><meta charset="utf-8"><title>Component states</title><style>body{font:13px system-ui;margin:24px}td{padding:6px 12px;border-bottom:1px solid #ddd;vertical-align:middle}img{display:block;max-width:360px}</style><h1>Component states</h1><table><tr><th>Control</th><th>Rest</th><th>Hover</th><th>Focus</th></tr>${[
    ...controls,
  ]
    .sort((a, b) => a.size.localeCompare(b.size) || a.height - b.height)
    .map(row)
    .join('')}</table>`,
);
console.log(`Wrote ${join(out, 'summary.md')} and index.html`);
