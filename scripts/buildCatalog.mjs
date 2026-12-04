// Writes dist/catalog.json from the built declarations: every exported component with its export
// group, the words from its `@intent` JSDoc tag, the purposes it accepts, its required props and, for props unions, the alternative required sets.
// Fails when an exported component has no `@intent` tag. Run after `tsc -p tsconfig.lib.json`.
import { globSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
// The root installs TypeScript 7, which has no compiler API. The docs workspace pins the 6.x API,
// the same one that builds the docs props tables.
const ts = createRequire(resolve(root, 'docs/package.json'))('typescript');
const SKIPPED_GROUPS = new Set(['icons']);

function isReactProp(prop) {
  return (prop.declarations ?? []).every((declaration) =>
    /[\\/]@types[\\/]react[\\/]/.test(declaration.getSourceFile().fileName),
  );
}

function resolveSymbol(checker, symbol) {
  return symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
}

/** Props type of an exported function that renders an element, or undefined for anything else. */
function propsTypeOf(checker, symbol) {
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
  if (declaration === undefined) {
    return undefined;
  }
  const signature = checker.getTypeOfSymbolAtLocation(symbol, declaration).getCallSignatures()[0];
  if (
    signature === undefined ||
    !/Element|ReactNode/.test(checker.typeToString(signature.getReturnType()))
  ) {
    return undefined;
  }
  const parameter = signature.getParameters()[0];
  return {
    declaration,
    type:
      parameter === undefined
        ? undefined
        : checker.getTypeOfSymbolAtLocation(parameter, declaration),
  };
}

function intentsOf(checker, symbol) {
  const tag = symbol.getJsDocTags(checker).find((candidate) => candidate.name === 'intent');
  const text = ts.displayPartsToString(tag?.text ?? []);
  return text
    .split(',')
    .map((word) => word.trim().toLowerCase())
    .filter(Boolean);
}

function stringLiterals(type) {
  const members = type.isUnion() ? type.types : [type];
  return members.filter((member) => member.isStringLiteral()).map((member) => member.value);
}

function purposesOf(checker, props, declaration) {
  const purpose = props.find((prop) => prop.getName() === 'purpose');
  if (purpose === undefined) {
    return [];
  }
  const type = checker.getTypeOfSymbolAtLocation(purpose, declaration);
  return stringLiterals(type).toSorted();
}

function requiredNames(props) {
  return props
    .filter((prop) => (prop.flags & ts.SymbolFlags.Optional) === 0)
    .map((prop) => prop.getName());
}

/** Required props of each branch of a props union, or of the single props type, with each branch's `purpose` values. */
function branchesOf(checker, type, declaration) {
  const branches = type === undefined ? [] : type.isUnion() ? type.types : [type];
  return branches.map((branch) => {
    const props = branch.getProperties().filter((prop) => !isReactProp(prop));
    return { required: requiredNames(props), purposes: purposesOf(checker, props, declaration) };
  });
}

/**
 * Props every branch requires and, when each branch needs more than that, the extra props of each
 * branch as alternatives (`DownloadButton` needs `href`, or `getFile` with `filename`). An
 * alternative that requires `purpose` lists the purposes that branch accepts (`IconButton` takes
 * a purpose only when it has a default icon).
 */
function requirementsOf(checker, type, declaration) {
  const branches = branchesOf(checker, type, declaration);
  const common = (branches[0]?.required ?? []).filter((name) =>
    branches.every((branch) => branch.required.includes(name)),
  );
  const alternatives = branches
    .map((branch) => {
      const props = branch.required.filter((name) => !common.includes(name)).toSorted();
      return props.includes('purpose') ? { props, purposes: branch.purposes } : { props };
    })
    .filter(
      (alternative, index, all) =>
        all.findIndex((other) => JSON.stringify(other) === JSON.stringify(alternative)) === index,
    );
  const everyBranchNeedsMore =
    alternatives.length > 1 && alternatives.every((alternative) => alternative.props.length > 0);
  return {
    requiredProps: common.toSorted(),
    ...(everyBranchNeedsMore ? { requiredOneOf: alternatives } : {}),
  };
}

function entryFor(checker, symbol, group) {
  const target = resolveSymbol(checker, symbol);
  const component = propsTypeOf(checker, target);
  if (component === undefined) {
    return undefined;
  }
  const props = (component.type?.getProperties() ?? []).filter((prop) => !isReactProp(prop));
  return {
    name: symbol.getName(),
    group,
    intents: intentsOf(checker, target),
    purposes: purposesOf(checker, props, component.declaration),
    ...requirementsOf(checker, component.type, component.declaration),
  };
}

function groupEntries(program, entry) {
  const checker = program.getTypeChecker();
  const group = relative(resolve(root, 'dist'), dirname(entry));
  const source = program.getSourceFile(entry);
  const moduleSymbol = source === undefined ? undefined : checker.getSymbolAtLocation(source);
  if (SKIPPED_GROUPS.has(group) || moduleSymbol === undefined) {
    return [];
  }
  return checker
    .getExportsOfModule(moduleSymbol)
    .filter((symbol) => /^[A-Z]/.test(symbol.getName()))
    .map((symbol) => entryFor(checker, symbol, group))
    .filter((entry) => entry !== undefined);
}

function buildCatalog() {
  const entries = globSync('dist/*/index.d.ts', { cwd: root })
    .map((file) => resolve(root, file))
    .toSorted();
  const program = ts.createProgram(entries, {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    noEmit: true,
    skipLibCheck: true,
    strict: true,
    target: ts.ScriptTarget.ES2022,
  });
  return entries
    .flatMap((entry) => groupEntries(program, entry))
    .toSorted((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
}

function main() {
  const components = buildCatalog();
  const untagged = components.filter((component) => component.intents.length === 0);
  if (untagged.length > 0) {
    const names = untagged.map((component) => `${component.group}/${component.name}`).join(', ');
    throw new Error(`Add an @intent tag to the JSDoc of: ${names}`);
  }
  writeFileSync(resolve(root, 'dist/catalog.json'), `${JSON.stringify({ components }, null, 2)}\n`);
  process.stdout.write(`Wrote dist/catalog.json with ${String(components.length)} components\n`);
}

main();
