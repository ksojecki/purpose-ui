import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { documentedComponents, componentDoc } from './props/propsData';

interface CatalogEntry {
  name: string;
  group: string;
  intents: string[];
  purposes: string[];
  requiredProps: string[];
  requiredOneOf?: { props: string[]; purposes?: string[] }[];
}

const packageRoot = dirname(
  createRequire(import.meta.url).resolve('@ksojecki/purpose-ui/package.json'),
);
const usageSkill = readFileSync(join(packageRoot, 'skills/purpose-ui/SKILL.md'), 'utf8');
const catalog = (
  JSON.parse(readFileSync(join(packageRoot, 'dist/catalog.json'), 'utf8')) as {
    components: CatalogEntry[];
  }
).components;

/** Intents the `## I want to` table must cover, each as a word of its row. */
const REQUIRED_INTENTS = [
  'save',
  'cancel',
  'delete',
  'create',
  'edit',
  'confirm',
  'forward',
  'back',
  'close',
  'retry',
  'refresh',
  'print',
  'download',
  'export',
  'share',
  'copy',
  'switch',
  'search',
  'failed',
  'loading',
  'sure',
  'unsaved',
  'periods',
  'another site',
  'skip',
  'page actions',
  'printing',
];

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

/** Rows of the `## I want to` table: the intent text and the components and purposes it names. */
export function intentRows(markdown: string) {
  const section = markdown.split(/^## /m).find((part) => part.startsWith('I want to\n')) ?? '';
  return section
    .split('\n')
    .filter((line) => line.startsWith('|') && !/^\|\s*(I want to|-)/.test(line))
    .map((line) => {
      const [intent = '', use = ''] = line
        .split('|')
        .slice(1)
        .map((cell) => cell.trim());
      return {
        intent,
        components: (use.match(/`[A-Z][A-Za-z]*`/g) ?? []).map((name) => name.slice(1, -1)),
        purposes: [...use.matchAll(/purpose="(\w+)"/g)].map((match) => match[1] ?? ''),
      };
    });
}

/** Problems in the intent table: components the package does not export and purposes the row's components reject. */
export function intentTableProblems(markdown: string) {
  return intentRows(markdown).flatMap(({ intent, components, purposes }) => {
    const unknown = components.filter((name) => !catalog.some((entry) => entry.name === name));
    const known = catalog.filter((entry) => components.includes(entry.name));
    const rejected = purposes.filter(
      (purpose) => !known.some((entry) => entry.purposes.includes(purpose)),
    );
    return [
      ...unknown.map((name) => `${intent}: ${name} is not exported`),
      ...rejected.map((purpose) => `${intent}: no component accepts purpose="${purpose}"`),
    ];
  });
}

describe('purpose-ui intent table', () => {
  it('names only exported components and accepted purposes', () => {
    expect(intentTableProblems(usageSkill)).toEqual([]);
  });

  it('fails and names the row when a component was renamed', () => {
    const renamed = usageSkill.replace('| `ExportMenu`', '| `ExportAction`');
    expect(intentTableProblems(renamed)).toEqual([
      'export in several formats: ExportAction is not exported',
    ]);
  });

  it('fails when a row names a purpose no component accepts', () => {
    const wrong = usageSkill.replace('`purpose="cancel"`', '`purpose="abort"`');
    expect(intentTableProblems(wrong)).toEqual(['cancel: no component accepts purpose="abort"']);
  });

  it('covers every required intent', () => {
    const rows = intentRows(usageSkill).map((row) => row.intent.toLowerCase());
    const uncovered = REQUIRED_INTENTS.filter((word) => !rows.some((row) => row.includes(word)));
    expect(uncovered).toEqual([]);
  });

  it('points print at a Button driven by usePrint', () => {
    const row = intentRows(usageSkill).find((entry) => entry.intent.includes('print'));
    expect(row?.components).toEqual(['Button']);
  });
});

describe('component catalogue', () => {
  it('finds IconButton for add and new, which NewButton used to answer', () => {
    for (const query of ['add', 'new']) {
      const names = catalog
        .filter((entry) => entry.intents.some((intent) => intent.includes(query)))
        .map((entry) => entry.name);
      expect(names).toContain('IconButton');
    }
  });

  it('has an entry with intents for every exported component', () => {
    const names = catalog.map((entry) => entry.name).toSorted();
    expect(names).toEqual(documentedComponents.toSorted());
    expect(catalog.filter((entry) => entry.intents.length === 0)).toEqual([]);
  });

  it('lists the alternative required props of DownloadButton', () => {
    expect(catalog.find((entry) => entry.name === 'DownloadButton')).toMatchObject({
      requiredProps: [],
      requiredOneOf: [{ props: ['href'] }, { props: ['filename', 'getFile'] }],
    });
  });

  it('limits the purpose-only IconButton alternative to default-icon purposes', () => {
    const entry = catalog.find((candidate) => candidate.name === 'IconButton');
    const purposeOnly = entry?.requiredOneOf?.find((alternative) =>
      alternative.props.includes('purpose'),
    );
    expect(purposeOnly?.purposes).toContain('retry');
    expect(purposeOnly?.purposes).not.toContain('toggle');
    expect(purposeOnly?.purposes).not.toContain('utility');
    expect(purposeOnly?.purposes).not.toContain('neutral');
  });

  it('no longer lists the buttons removed in 0.23', () => {
    const removed = [
      'BackButton',
      'CloseButton',
      'PrintButton',
      'RefreshButton',
      'RetryButton',
      'ShareButton',
    ];
    expect(catalog.filter((entry) => removed.includes(entry.name))).toEqual([]);
  });
});
