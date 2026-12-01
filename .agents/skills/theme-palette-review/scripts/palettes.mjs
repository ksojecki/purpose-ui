#!/usr/bin/env node
// Checks every palette in themes/*.css (or the files given): token completeness, docs coverage
// of custom tokens and the contrast of the pairs the components actually render.
// Usage: node .agents/skills/theme-palette-review/scripts/palettes.mjs [themes/a.css ...]
// Exits 1 when a pair fails or a theme misses a token.
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { formatHex, interpolate, parse, wcagContrast } from 'culori';

const root = resolve(import.meta.dirname, '../../../..');
const files = process.argv.slice(2).length
  ? process.argv.slice(2).map((file) => resolve(file))
  : readdirSync(join(root, 'themes'))
      .filter((file) => file.endsWith('.css'))
      .map((file) => join(root, 'themes', file));
const themingGuide = readFileSync(join(root, 'docs/src/content/guides/theming.mdx'), 'utf8');
const sharedCss = readFileSync(join(root, 'theme.css'), 'utf8');

function sourceFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() && /\.(tsx?|css)$/.test(entry.name) && !entry.name.includes('.spec.'),
    )
    .map((entry) => join(entry.parentPath, entry.name));
}

function themesIn(css) {
  const blocks = css.matchAll(/@plugin\s+["']daisyui\/theme["']\s*{([^}]*)}/g);
  return [...blocks].map(([, body]) => {
    const tokens = {};
    for (const [, name, value] of body.matchAll(
      /^\s*(--[\w-]+|name|color-scheme)\s*:\s*([^;]+);/gm,
    )) {
      tokens[name] = value.trim().replace(/^['"]|['"]$/g, '');
    }
    return tokens;
  });
}

// `color-mix(in srgb, a share%, b)` as theme.css writes it.
const mix = (a, share, b) => formatHex(interpolate([b, a], 'rgb')(share));
const over = (color, alpha, below) => mix(color, alpha, below);

function pairs(t) {
  const c = (name) => t[`--color-${name}`];
  const soft = Number.parseFloat(t['--soft-ink-share'] ?? '100') / 100;
  const roles = [
    'primary',
    'secondary',
    'accent',
    'neutral',
    'info',
    'success',
    'warning',
    'error',
  ];
  return [
    ...['100', '200', '300'].map((step) => [
      `base-content on base-${step}`,
      c('base-content'),
      c(`base-${step}`),
      4.5,
    ]),
    ['ink-muted on base-100', t['--ink-muted'], c('base-100'), 4.5],
    ['ink-muted on base-200', t['--ink-muted'], c('base-200'), 4.5],
    [
      'base-content/60 on base-100 (daisyUI table header)',
      over(c('base-content'), 0.6, c('base-100')),
      c('base-100'),
      4.5,
    ],
    [
      'base-content/70 on base-100 (muted body copy)',
      over(c('base-content'), 0.7, c('base-100')),
      c('base-100'),
      4.5,
    ],
    ['navbar-content on navbar-bg', t['--navbar-content'], t['--navbar-bg'], 4.5],
    ...roles.map((role) => [
      `${role}-content on ${role} (solid)`,
      c(`${role}-content`),
      c(role),
      4.5,
    ]),
    ...roles.map((role) => [
      `${role} soft button label`,
      mix(c(role), soft, c('base-content')),
      mix(c(role), 0.15, c('base-100')),
      4.5,
    ]),
    ...['primary', 'error', 'success'].map((role) => [
      `${role} text/link on base-100`,
      c(role),
      c('base-100'),
      4.5,
    ]),
    ['control-border on base-100 (1.4.11)', t['--control-border'], c('base-100'), 3],
    [
      'focus ring (primary 70%) on base-100 (1.4.11)',
      over(c('primary'), 0.7, c('base-100')),
      c('base-100'),
      3,
    ],
  ];
}

const themes = files.flatMap((file) =>
  themesIn(readFileSync(file, 'utf8')).map((t) => ({ file, t })),
);
// The shipped palettes are always the reference, so reviewing one file still finds its gaps.
const reference = readdirSync(join(root, 'themes'))
  .filter((file) => file.endsWith('.css'))
  .flatMap((file) => themesIn(readFileSync(join(root, 'themes', file), 'utf8')));
const allTokens = new Set(
  [...reference, ...themes.map(({ t }) => t)].flatMap((t) =>
    Object.keys(t).filter((k) => k.startsWith('--')),
  ),
);
let failed = false;
const lines = ['# Palette review', ''];

lines.push('## Token completeness', '');
// Compare like with like: dark themes may set tokens (such as `--overlay-scrim`) that light ones leave to a fallback.
for (const { t } of themes) {
  const peers = [...reference, ...themes.map(({ t: other }) => other)].filter(
    (other) => other['color-scheme'] === t['color-scheme'],
  );
  const expected = new Set(
    peers.flatMap((other) => Object.keys(other).filter((k) => k.startsWith('--'))),
  );
  const missing = [...expected].filter((token) => !(token in t));
  failed ||= missing.length > 0;
  lines.push(`- ${t.name}: ${missing.length ? `missing ${missing.join(', ')}` : 'complete'}`);
}

const daisyTokens = /^--(color-|radius-|size-|border$|depth$|noise$)/;
const custom = [...allTokens].filter((token) => !daisyTokens.test(token));
const undocumented = custom.filter((token) => !themingGuide.includes(token));
const readers = [
  sharedCss,
  ...sourceFiles(join(root, 'src')).map((file) => readFileSync(file, 'utf8')),
];
const unused = custom.filter(
  (token) => !readers.some((text) => new RegExp(`var\\(\\s*${token}\\b|\\(${token}\\)`).test(text)),
);
lines.push(
  '',
  '## Custom tokens',
  '',
  `${custom.length} custom tokens per theme.`,
  `- Not in docs/src/content/guides/theming.mdx: ${undocumented.join(', ') || 'none'}`,
  `- Not read by theme.css or src/: ${unused.join(', ') || 'none'}`,
  '',
);

for (const { file, t } of themes) {
  lines.push(
    `## ${t.name} (${file.slice(root.length + 1)})`,
    '',
    '| Pair | Ratio | Needs | Result |',
    '| --- | --- | --- | --- |',
  );
  for (const [name, fg, bg, needs] of pairs(t)) {
    if (!fg || !bg || !parse(fg) || !parse(bg)) {
      lines.push(`| ${name} | – | ${needs} | **missing token** |`);
      failed = true;
      continue;
    }
    const ratio = wcagContrast(fg, bg);
    const pass = ratio >= needs;
    failed ||= !pass;
    lines.push(`| ${name} | ${ratio.toFixed(2)} | ${needs} | ${pass ? 'pass' : '**FAIL**'} |`);
  }
  lines.push('');
}

console.log(lines.join('\n'));
process.exitCode = failed ? 1 : 0;
