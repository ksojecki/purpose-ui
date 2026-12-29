// Bundles one named export from the built package, as an app importing it would, and fails when
// the output carries a library that export does not use. Packages with `sideEffects` set and
// shared chunks made this drag in all of culori and the full react-icons set. Run after `pnpm build`.
import { build } from 'vite';
import { resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '..');
const VIRTUAL_ENTRY_ID = 'virtual:tree-shaking-probe';
const RESOLVED_ENTRY_ID = `\0${VIRTUAL_ENTRY_ID}`;
const TRACKED_LIBRARIES = ['culori', 'cally', 'react-icons', 'react-router'];
const ICON_LIMIT_BYTES = 50_000;

const PROBES = [
  { exportName: 'Input', entry: 'forms', checks: [absent('culori'), absent('react-icons')] },
  {
    exportName: 'Button',
    entry: 'actions',
    checks: [absent('culori'), absent('react-icons')],
  },
  {
    exportName: 'DatePicker',
    entry: 'forms',
    checks: [absent('culori'), absent('react-icons')],
  },
  {
    exportName: 'PurposeUIProvider',
    entry: 'provider',
    checks: [absent('culori'), absent('react-icons'), absent('react-router')],
  },
  { exportName: 'ColorWheel', entry: 'forms', checks: [present('culori')] },
  {
    exportName: 'tablerIcons',
    entry: 'tabler-icons',
    checks: [present('react-icons'), under('react-icons', ICON_LIMIT_BYTES)],
  },
];

function absent(library) {
  return { library, kind: 'absent' };
}

function present(library) {
  return { library, kind: 'present' };
}

function under(library, limitBytes) {
  return { library, kind: 'under', limitBytes };
}

function virtualEntryPlugin(exportName, entryPath) {
  return {
    name: 'tree-shaking-probe-entry',
    resolveId(id) {
      return id === VIRTUAL_ENTRY_ID ? RESOLVED_ENTRY_ID : null;
    },
    load(id) {
      if (id !== RESOLVED_ENTRY_ID) {
        return null;
      }
      return `import { ${exportName} } from ${JSON.stringify(entryPath)};\nexport const probe = ${exportName};\n`;
    },
  };
}

function collectOutputChunks(buildResult) {
  const outputs = Array.isArray(buildResult) ? buildResult : [buildResult];
  return outputs.flatMap((output) => output.output).filter((item) => item.type === 'chunk');
}

function collectModuleEntries(buildResult) {
  return collectOutputChunks(buildResult).flatMap((chunk) => Object.entries(chunk.modules));
}

// Sums renderedLength per tracked library across every module of every chunk.
function sumRenderedBytesByLibrary(buildResult) {
  const totals = Object.fromEntries(TRACKED_LIBRARIES.map((library) => [library, 0]));
  const moduleEntries = collectModuleEntries(buildResult);
  for (const [moduleId, moduleInfo] of moduleEntries) {
    for (const library of TRACKED_LIBRARIES) {
      if (moduleId.includes(`/node_modules/${library}/`)) {
        totals[library] += moduleInfo.renderedLength;
      }
    }
  }
  // An empty bundle would pass every `absent` check.
  totals.package = moduleEntries
    .filter(([moduleId]) => moduleId.startsWith(resolve(repoRoot, 'dist')))
    .reduce((sum, [, moduleInfo]) => sum + moduleInfo.renderedLength, 0);
  return totals;
}

async function probeExport(probe) {
  const entryPath = resolve(repoRoot, 'dist', probe.entry, 'index.js');
  const buildResult = await build({
    root: repoRoot,
    configFile: false,
    logLevel: 'silent',
    plugins: [virtualEntryPlugin(probe.exportName, entryPath)],
    build: {
      write: false,
      rolldownOptions: {
        input: VIRTUAL_ENTRY_ID,
        external: ['react', 'react-dom', 'react/jsx-runtime'],
        // Keeps the probe export; without 'strict' the bundler drops it and the output is empty.
        preserveEntrySignatures: 'strict',
        output: { format: 'es' },
      },
    },
  });
  return sumRenderedBytesByLibrary(buildResult);
}

function describeCheck(check) {
  if (check.kind === 'absent') {
    return `no ${check.library}`;
  }
  if (check.kind === 'present') {
    return `some ${check.library}`;
  }
  return `${check.library} under ${check.limitBytes} bytes`;
}

function findCheckFailure(probe, totals) {
  if (totals.package === 0) {
    return `${probe.exportName} from ${probe.entry} bundles none of the package`;
  }
  for (const check of probe.checks) {
    const bytes = totals[check.library];
    const failed =
      (check.kind === 'absent' && bytes > 0) ||
      (check.kind === 'present' && bytes === 0) ||
      (check.kind === 'under' && bytes >= check.limitBytes);
    if (failed) {
      return `${probe.exportName} from ${probe.entry} bundles ${check.library}: ${bytes} rendered bytes (expected ${describeCheck(check)})`;
    }
  }
  return null;
}

async function main() {
  // Probes run concurrently; each one has its own build, so they do not share state.
  const totalsPerProbe = await Promise.all(PROBES.map((probe) => probeExport(probe)));
  const failures = [];
  PROBES.forEach((probe, index) => {
    const totals = totalsPerProbe[index];
    const summary = TRACKED_LIBRARIES.map((library) => `${library}=${totals[library]}`).join(' ');
    process.stdout.write(`${probe.exportName} (${probe.entry}): ${summary}\n`);
    const failure = findCheckFailure(probe, totals);
    if (failure !== null) {
      failures.push(failure);
    }
  });
  if (failures.length > 0) {
    throw new Error(`tree-shaking check failed:\n${failures.join('\n')}`);
  }
  process.stdout.write('tree-shaking check passed\n');
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
