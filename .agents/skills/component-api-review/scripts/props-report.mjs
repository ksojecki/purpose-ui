#!/usr/bin/env node
// Summarises the public props of every exported component from docs/src/generated/props.json,
// which docs/scripts/props.mts builds from the published declarations. Run `pnpm build` and
// `pnpm docs:build` (or `pnpm --filter @ksojecki/purpose-ui-docs props`) first so the file is current.
// Usage: node .agents/skills/component-api-review/scripts/props-report.mjs [--max 10]
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const { values: args } = parseArgs({ options: { max: { type: 'string', default: '10' } } });
const max = Number(args.max);
const root = resolve(import.meta.dirname, '../../../..');
const docs = JSON.parse(readFileSync(join(root, 'docs/src/generated/props.json'), 'utf8'));

// Props that pick a look; more than one on a component means callers must learn how they combine.
const STYLE_AXES = [
  'purpose',
  'tone',
  'variant',
  'appearance',
  'color',
  'kind',
  'emphasis',
  'intent',
];
const components = Object.entries(docs).map(([name, doc]) => ({ name, ...doc }));
const lines = ['# Component API report', '', `${components.length} components.`, ''];

lines.push(
  `## More than ${max} props`,
  '',
  '| Component | Props | Booleans | Render props / nodes | File |',
  '| --- | --- | --- | --- | --- |',
);
for (const c of components
  .filter((c) => c.props.length > max)
  .sort((a, b) => b.props.length - a.props.length)) {
  const booleans = c.props.filter((p) => p.type === 'boolean').length;
  const slots = c.props.filter((p) => /ReactNode|=>\s*ReactNode|JSX/.test(p.type)).length;
  lines.push(`| ${c.name} | ${c.props.length} | ${booleans} | ${slots} | ${c.file} |`);
}

lines.push('', '## Several style axes on one component', '');
for (const c of components) {
  const axes = c.props
    .filter((p) => STYLE_AXES.includes(p.name))
    .map((p) => `\`${p.name}: ${p.type}\``);
  if (axes.length > 1) {
    lines.push(`- ${c.name}: ${axes.join(', ')}`);
  }
}

lines.push('', '## Same prop name, different types', '');
const byName = new Map();
for (const c of components) {
  for (const p of c.props) {
    const entry = byName.get(p.name) ?? new Map();
    entry.set(p.type, [...(entry.get(p.type) ?? []), c.name]);
    byName.set(p.name, entry);
  }
}
for (const [name, types] of [...byName].sort()) {
  if (
    types.size > 1 &&
    !['children', 'onChange', 'value', 'defaultValue', 'onSelect'].includes(name)
  ) {
    lines.push(
      `- \`${name}\`: ${[...types].map(([type, users]) => `\`${type}\` (${users.join(', ')})`).join('; ')}`,
    );
  }
}

lines.push('', '## Naming patterns to check', '');
const names = [...byName.keys()];
const pairs = [
  [/^is([A-Z]\w*)$/, (m) => m[1][0].toLowerCase() + m[1].slice(1)],
  [/^show([A-Z]\w*)$/, (m) => `hide${m[1]}`],
  [/^(\w+)Label$/, (m) => `${m[1]}Text`],
];
for (const [pattern, other] of pairs) {
  for (const name of names) {
    const match = name.match(pattern);
    if (match && names.includes(other(match))) {
      lines.push(`- \`${name}\` and \`${other(match)}\` both exist`);
    }
  }
}
const booleanNegatives = names.filter(
  (n) => /^(no|disable|hide)[A-Z]/.test(n) && [...byName.get(n).keys()].includes('boolean'),
);
if (booleanNegatives.length) {
  lines.push(
    `- Negative booleans (prefer the positive form with a default): ${booleanNegatives.map((n) => `\`${n}\``).join(', ')}`,
  );
}

lines.push('', '## Required props', '');
for (const c of components) {
  const required = c.props.filter((p) => p.required && p.name !== 'children').map((p) => p.name);
  if (required.length > 2) {
    lines.push(`- ${c.name}: ${required.join(', ')}`);
  }
}

lines.push('', '## Undocumented props', '');
for (const c of components) {
  const bare = c.props.filter((p) => !p.description && p.name !== 'children').map((p) => p.name);
  if (bare.length) {
    lines.push(`- ${c.name}: ${bare.join(', ')}`);
  }
}

console.log(`${lines.join('\n')}\n`);
