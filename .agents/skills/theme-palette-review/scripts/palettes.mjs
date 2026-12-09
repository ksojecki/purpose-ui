#!/usr/bin/env node
// Checks every palette in themes/*.css (or the files given): token completeness, docs coverage
// of custom tokens and the contrast of the pairs the components actually render.
// Usage: node .agents/skills/theme-palette-review/scripts/palettes.mjs [themes/a.css ...]
// Exits 1 when a pair fails or a theme misses a token.
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { formatHex, interpolate, parse, wcagContrast } from 'culori';

const ROOT = resolve(import.meta.dirname, '../../../..');
const DAISY_TOKENS = /^--(color-|radius-|size-|border$|depth$|noise$)/;
const COLOR_ROLES = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'info',
  'success',
  'warning',
  'error',
];

function listSourceFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() && /\.(tsx?|css)$/.test(entry.name) && !entry.name.includes('.spec.'),
    )
    .map((entry) => join(entry.parentPath, entry.name));
}

function parseThemes(css) {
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

// `color-mix(in srgb, foreground share%, background)` as theme.css writes it.
function mixColors(foreground, share, background) {
  return formatHex(interpolate([background, foreground], 'rgb')(share));
}

// `--color-<role>-soft` in theme.css: `color-mix(in oklab, role share%, base-100)`.
function mixOklab(foreground, share, background) {
  return formatHex(interpolate([background, foreground], 'oklab')(share));
}

// Navbar links: non-current links at 82% of the navbar text, the current link on an 8% tint.
function navbarLinkPairs(theme) {
  const color = (name) => theme[`--color-${name}`];
  return [
    [
      'navbar muted link (content 82%) on navbar-bg',
      mixColors(theme['--navbar-content'], 0.82, theme['--navbar-bg']),
      theme['--navbar-bg'],
      4.5,
    ],
    [
      'navbar current link on 8% tint',
      theme['--navbar-content'],
      mixColors(theme['--navbar-content'], 0.08, theme['--navbar-bg']),
      4.5,
    ],
    [
      'brand navbar muted link (primary-content 82%) on primary',
      mixColors(color('primary-content'), 0.82, color('primary')),
      color('primary'),
      4.5,
    ],
    [
      'brand navbar current link on 8% tint',
      color('primary-content'),
      mixColors(color('primary-content'), 0.08, color('primary')),
      4.5,
    ],
  ];
}

function contrastPairs(theme) {
  const color = (name) => theme[`--color-${name}`];
  const softShare = Number.parseFloat(theme['--soft-ink-share'] ?? '100') / 100;
  const roleSoftShare = Number.parseFloat(theme['--role-soft-share'] ?? '16') / 100;
  return [
    ...['100', '200', '300'].map((step) => [
      `base-content on base-${step}`,
      color('base-content'),
      color(`base-${step}`),
      4.5,
    ]),
    ['ink-muted on base-100', theme['--ink-muted'], color('base-100'), 4.5],
    ['ink-muted on base-200', theme['--ink-muted'], color('base-200'), 4.5],
    [
      'base-content/60 on base-100 (daisyUI table header)',
      mixColors(color('base-content'), 0.6, color('base-100')),
      color('base-100'),
      4.5,
    ],
    [
      'base-content/70 on base-100 (muted body copy)',
      mixColors(color('base-content'), 0.7, color('base-100')),
      color('base-100'),
      4.5,
    ],
    ['navbar-content on navbar-bg', theme['--navbar-content'], theme['--navbar-bg'], 4.5],
    ...navbarLinkPairs(theme),
    ...COLOR_ROLES.map((role) => [
      `${role}-content on ${role} (solid)`,
      color(`${role}-content`),
      color(role),
      4.5,
    ]),
    ...COLOR_ROLES.map((role) => [
      `${role} soft button label`,
      mixColors(color(role), softShare, color('base-content')),
      mixColors(color(role), 0.15, color('base-100')),
      4.5,
    ]),
    // Low emphasis buttons: the role's ink at rest, on its soft tint while hovered.
    ...COLOR_ROLES.map((role) => [
      `${role} low emphasis label (ink on base-100)`,
      theme[`--color-${role}-ink`] ?? color(role),
      color('base-100'),
      4.5,
    ]),
    ...COLOR_ROLES.map((role) => [
      `${role} low emphasis hover (ink on soft)`,
      theme[`--color-${role}-ink`] ?? color(role),
      mixOklab(color(role), roleSoftShare, color('base-100')),
      4.5,
    ]),
    ...['primary', 'error', 'success'].map((role) => [
      `${role} text/link on base-100`,
      color(role),
      color('base-100'),
      4.5,
    ]),
    ['control-border on base-100 (1.4.11)', theme['--control-border'], color('base-100'), 3],
    [
      'focus ring (primary 70%) on base-100 (1.4.11)',
      mixColors(color('primary'), 0.7, color('base-100')),
      color('base-100'),
      3,
    ],
  ];
}

function checkTokenCompleteness(themes, referenceThemes) {
  const lines = ['## Token completeness', ''];
  let failed = false;
  const allThemes = [...referenceThemes, ...themes.map(({ theme }) => theme)];

  // Compare like with like: dark themes may set tokens (such as `--overlay-scrim`) that light ones leave to a fallback.
  for (const { theme } of themes) {
    const peers = allThemes.filter((other) => other['color-scheme'] === theme['color-scheme']);
    const expected = new Set(
      peers.flatMap((other) => Object.keys(other).filter((key) => key.startsWith('--'))),
    );
    const missing = [...expected].filter((token) => !(token in theme));
    failed ||= missing.length > 0;
    const status = missing.length > 0 ? `missing ${missing.join(', ')}` : 'complete';
    lines.push(`- ${theme.name}: ${status}`);
  }
  return { lines, failed };
}

function checkCustomTokens(allTokens) {
  const themingGuide = readFileSync(join(ROOT, 'docs/src/content/guides/theming.mdx'), 'utf8');
  const sharedCss = readFileSync(join(ROOT, 'theme.css'), 'utf8');
  const customTokens = [...allTokens].filter((token) => !DAISY_TOKENS.test(token));
  const undocumented = customTokens.filter((token) => !themingGuide.includes(token));
  const readers = [
    sharedCss,
    ...listSourceFiles(join(ROOT, 'src')).map((file) => readFileSync(file, 'utf8')),
  ];
  const unused = customTokens.filter(
    (token) =>
      !readers.some((text) => new RegExp(`var\\(\\s*${token}\\b|\\(${token}\\)`).test(text)),
  );
  return [
    '',
    '## Custom tokens',
    '',
    `${customTokens.length} custom tokens per theme.`,
    `- Not in docs/src/content/guides/theming.mdx: ${undocumented.join(', ') || 'none'}`,
    `- Not read by theme.css or src/: ${unused.join(', ') || 'none'}`,
    '',
  ];
}

function checkThemeContrast(file, theme) {
  const lines = [
    `## ${theme.name} (${file.slice(ROOT.length + 1)})`,
    '',
    '| Pair | Ratio | Needs | Result |',
    '| --- | --- | --- | --- |',
  ];
  let failed = false;
  for (const [name, foreground, background, required] of contrastPairs(theme)) {
    if (!foreground || !background || !parse(foreground) || !parse(background)) {
      lines.push(`| ${name} | – | ${required} | **missing token** |`);
      failed = true;
      continue;
    }
    const ratio = wcagContrast(foreground, background);
    const pass = ratio >= required;
    failed ||= !pass;
    lines.push(`| ${name} | ${ratio.toFixed(2)} | ${required} | ${pass ? 'pass' : '**FAIL**'} |`);
  }
  lines.push('');
  return { lines, failed };
}

function main() {
  const cliArgs = process.argv.slice(2);
  const files =
    cliArgs.length > 0
      ? cliArgs.map((file) => resolve(file))
      : readdirSync(join(ROOT, 'themes'))
          .filter((file) => file.endsWith('.css'))
          .map((file) => join(ROOT, 'themes', file));

  const themes = files.flatMap((file) =>
    parseThemes(readFileSync(file, 'utf8')).map((theme) => ({ file, theme })),
  );
  // The shipped palettes are always the reference, so reviewing one file still finds its gaps.
  const referenceThemes = readdirSync(join(ROOT, 'themes'))
    .filter((file) => file.endsWith('.css'))
    .flatMap((file) => parseThemes(readFileSync(join(ROOT, 'themes', file), 'utf8')));

  const allTokens = new Set(
    [...referenceThemes, ...themes.map(({ theme }) => theme)].flatMap((theme) =>
      Object.keys(theme).filter((key) => key.startsWith('--')),
    ),
  );

  const completeness = checkTokenCompleteness(themes, referenceThemes);
  let failed = completeness.failed;
  const lines = ['# Palette review', '', ...completeness.lines, ...checkCustomTokens(allTokens)];

  for (const { file, theme } of themes) {
    const report = checkThemeContrast(file, theme);
    failed ||= report.failed;
    lines.push(...report.lines);
  }

  console.log(lines.join('\n'));
  process.exitCode = failed ? 1 : 0;
}

main();
