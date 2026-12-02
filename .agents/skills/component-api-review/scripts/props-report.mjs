#!/usr/bin/env node
// Summarises the public props of every exported component from docs/src/generated/props.json,
// which docs/scripts/props.mts builds from the published declarations. Run `pnpm build` and
// `pnpm docs:build` (or `pnpm --filter @ksojecki/purpose-ui-docs props`) first so the file is current.
// Usage: node .agents/skills/component-api-review/scripts/props-report.mjs [--max 10]
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const ROOT = resolve(import.meta.dirname, '../../../..');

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

const IGNORED_SHARED_PROPS = new Set(['children', 'onChange', 'value', 'defaultValue', 'onSelect']);

const NAMING_PAIRS = [
  [/^is([A-Z]\w*)$/, (match) => match[1][0].toLowerCase() + match[1].slice(1)],
  [/^show([A-Z]\w*)$/, (match) => `hide${match[1]}`],
  [/^(\w+)Label$/, (match) => `${match[1]}Text`],
];

function formatLargeComponentsSection(components, maxProps) {
  const lines = [
    `## More than ${maxProps} props`,
    '',
    '| Component | Props | Booleans | Render props / nodes | File |',
    '| --- | --- | --- | --- | --- |',
  ];
  const oversized = components
    .filter((component) => component.props.length > maxProps)
    .toSorted((left, right) => right.props.length - left.props.length);
  for (const component of oversized) {
    const booleans = component.props.filter((prop) => prop.type === 'boolean').length;
    const slots = component.props.filter((prop) =>
      /ReactNode|=>\s*ReactNode|JSX/.test(prop.type),
    ).length;
    lines.push(
      `| ${component.name} | ${component.props.length} | ${booleans} | ${slots} | ${component.file} |`,
    );
  }
  return lines;
}

function formatStyleAxesSection(components) {
  const lines = ['', '## Several style axes on one component', ''];
  for (const component of components) {
    const axes = component.props
      .filter((prop) => STYLE_AXES.includes(prop.name))
      .map((prop) => `\`${prop.name}: ${prop.type}\``);
    if (axes.length > 1) {
      lines.push(`- ${component.name}: ${axes.join(', ')}`);
    }
  }
  return lines;
}

function indexPropsByName(components) {
  const byName = new Map();
  for (const component of components) {
    for (const prop of component.props) {
      const types = byName.get(prop.name) ?? new Map();
      types.set(prop.type, [...(types.get(prop.type) ?? []), component.name]);
      byName.set(prop.name, types);
    }
  }
  return byName;
}

function formatTypeMismatchSection(propsByName) {
  const lines = ['', '## Same prop name, different types', ''];
  const sortedEntries = [...propsByName].toSorted(([left], [right]) => left.localeCompare(right));
  for (const [name, types] of sortedEntries) {
    if (types.size > 1 && !IGNORED_SHARED_PROPS.has(name)) {
      const summary = [...types]
        .map(([type, users]) => `\`${type}\` (${users.join(', ')})`)
        .join('; ');
      lines.push(`- \`${name}\`: ${summary}`);
    }
  }
  return lines;
}

function formatNamingSection(propsByName) {
  const lines = ['', '## Naming patterns to check', ''];
  const names = [...propsByName.keys()];
  for (const [pattern, counterpart] of NAMING_PAIRS) {
    for (const name of names) {
      const match = name.match(pattern);
      if (match && names.includes(counterpart(match))) {
        lines.push(`- \`${name}\` and \`${counterpart(match)}\` both exist`);
      }
    }
  }
  const booleanNegatives = names.filter(
    (name) =>
      /^(no|disable|hide)[A-Z]/.test(name) && [...propsByName.get(name).keys()].includes('boolean'),
  );
  if (booleanNegatives.length > 0) {
    const formatted = booleanNegatives.map((name) => `\`${name}\``).join(', ');
    lines.push(`- Negative booleans (prefer the positive form with a default): ${formatted}`);
  }
  return lines;
}

function formatRequiredAndUndocumentedSections(components) {
  const lines = ['', '## Required props', ''];
  for (const component of components) {
    const required = component.props
      .filter((prop) => prop.required && prop.name !== 'children')
      .map((prop) => prop.name);
    if (required.length > 2) {
      lines.push(`- ${component.name}: ${required.join(', ')}`);
    }
  }
  lines.push('', '## Undocumented props', '');
  for (const component of components) {
    const undocumented = component.props
      .filter((prop) => !prop.description && prop.name !== 'children')
      .map((prop) => prop.name);
    if (undocumented.length > 0) {
      lines.push(`- ${component.name}: ${undocumented.join(', ')}`);
    }
  }
  return lines;
}

function main() {
  const { values: args } = parseArgs({ options: { max: { type: 'string', default: '10' } } });
  const maxProps = Number(args.max);
  const docs = JSON.parse(readFileSync(join(ROOT, 'docs/src/generated/props.json'), 'utf8'));
  const components = Object.entries(docs).map(([name, doc]) => ({ name, ...doc }));
  const propsByName = indexPropsByName(components);

  const lines = [
    '# Component API report',
    '',
    `${components.length} components.`,
    '',
    ...formatLargeComponentsSection(components, maxProps),
    ...formatStyleAxesSection(components),
    ...formatTypeMismatchSection(propsByName),
    ...formatNamingSection(propsByName),
    ...formatRequiredAndUndocumentedSections(components),
  ];
  console.log(`${lines.join('\n')}\n`);
}

main();
