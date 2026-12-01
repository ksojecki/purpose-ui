import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { documentedComponents, componentDoc } from './props/propsData';

const packageRoot = dirname(
  createRequire(import.meta.url).resolve('@ksojecki/purpose-ui/package.json'),
);
const usageSkill = readFileSync(join(packageRoot, 'skills/purpose-ui/SKILL.md'), 'utf8');

/** Components listed under each `###` heading of `## Components`: the backticked names before a bullet's colon. */
export function listedComponents(markdown: string) {
  const listed: { group: string; name: string }[] = [];
  let section = '';
  let group = '';
  for (const line of markdown.split('\n')) {
    if (line.startsWith('## ')) {
      section = line.slice(3).trim();
      group = '';
    } else if (line.startsWith('### ')) {
      group = section === 'Components' ? line.slice(4).trim() : '';
    } else if (group && line.startsWith('- ')) {
      const names =
        line
          .slice(2)
          .split(':')[0]
          .match(/`[A-Z][A-Za-z]*`/g) ?? [];
      listed.push(...names.map((name) => ({ group, name: name.slice(1, -1) })));
    }
  }
  return listed;
}

/** Exported components missing from their group in the skill, and listed names their heading does not export. */
export function skillCoverage(markdown: string) {
  const listed = listedComponents(markdown);
  return {
    missing: documentedComponents.filter(
      (name) =>
        !listed.some((entry) => entry.name === name && entry.group === componentDoc(name).subpath),
    ),
    unknown: listed
      .filter(
        ({ group, name }) =>
          !documentedComponents.includes(name) || componentDoc(name).subpath !== group,
      )
      .map(({ group, name }) => `${group}: ${name}`),
  };
}

describe('purpose-ui usage skill', () => {
  it('lists every exported component under its group and nothing else', () => {
    expect(skillCoverage(usageSkill)).toEqual({ missing: [], unknown: [] });
  });

  it('fails when a component is removed from the skill', () => {
    const withoutButton = usageSkill.replace('- `Button`:', '- Button:');
    expect(skillCoverage(withoutButton).missing).toEqual(['Button']);
  });

  it('fails on a component the group does not export', () => {
    const withExtra = usageSkill.replace('### actions\n', '### actions\n\n- `Hovercraft`: none.\n');
    expect(skillCoverage(withExtra).unknown).toEqual(['actions: Hovercraft']);
  });

  it('fails on a component under a heading that is not an export group', () => {
    const extra = usageSkill.replace(
      '### Other subpaths\n',
      '### widgets\n\n- `Gizmo`: gone.\n\n### Other subpaths\n',
    );
    expect(skillCoverage(extra).unknown).toEqual(['widgets: Gizmo']);
  });

  it('fails on a component listed under the wrong group', () => {
    const moved = usageSkill.replace('### data\n', '### data\n\n- `Button`: moved.\n');
    expect(skillCoverage(moved).unknown).toEqual(['data: Button']);
  });
});
