import { existsSync, globSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, relative, resolve } from 'node:path';
import ts from 'typescript';

export interface PropDoc {
  default?: string;
  /** What to use instead, from the `@deprecated` tag. Empty when the tag has no text. */
  deprecated?: string;
  description: string;
  name: string;
  required: boolean;
  type: string;
}

export interface ComponentPropsDoc {
  element?: string;
  excludedAttributes: string[];
  file: string;
  omitted: string[];
  props: PropDoc[];
  subpath: string;
}

/** Root of the installed `@ksojecki/purpose-ui` package. */
export function packageRoot(from: string = import.meta.dirname): string {
  return dirname(
    createRequire(resolve(from, 'package.json')).resolve('@ksojecki/purpose-ui/package.json'),
  );
}

function isReactTypes(declaration: ts.Declaration) {
  return /[\\/]@types[\\/]react[\\/]/.test(declaration.getSourceFile().fileName);
}

/** `<'button'>` or `ButtonHTMLAttributes<HTMLButtonElement>` → `button`. */
function nativeElementOf(baseTypes: string[]): string | undefined {
  for (const base of baseTypes) {
    const tag = /(?:ComponentProps\w*|JSX\.IntrinsicElements)<'(\w+)'>|\['(\w+)'\]/.exec(base);
    if (tag !== null) {
      return tag[1] ?? tag[2];
    }
    const element = /HTMLAttributes<HTML(\w+)Element>/.exec(base);
    if (element !== null) {
      const name = element[1].toLowerCase();
      return { anchor: 'a', '': 'element', span: 'span', div: 'div' }[name] ?? name;
    }
  }
  return undefined;
}

/** Texts of the types a props declaration extends or intersects with. */
function baseTypesOf(declaration: ts.Declaration | undefined): string[] {
  if (declaration === undefined) {
    return [];
  }
  if (ts.isInterfaceDeclaration(declaration)) {
    return (declaration.heritageClauses ?? []).flatMap((clause) =>
      clause.types.map((type) => type.getText()),
    );
  }
  if (ts.isTypeAliasDeclaration(declaration)) {
    const type = declaration.type;
    const parts = ts.isIntersectionTypeNode(type) ? type.types : [type];
    return parts.filter((part) => !ts.isTypeLiteralNode(part)).map((part) => part.getText());
  }
  return [];
}

/** Native attributes a base type removes, such as `type` and `size` in `Omit<ComponentProps<'input'>, 'type' | 'size'>`. */
function excludedAttributesOf(baseTypes: string[]): string[] {
  return baseTypes.flatMap((base) => {
    const keys =
      /Omit<\s*(?:ComponentProps\w*|\w*HTMLAttributes)<[^>]+>\s*,([^>]+)>/.exec(base)?.[1] ?? '';
    return [...keys.matchAll(/'([\w-]+)'/g)].map((match) => match[1]);
  });
}

function firstOmitted(baseTypes: string[]): string[] {
  return baseTypes
    .flatMap((base) => [...base.matchAll(/Omit<(\w+Props)\b/g)].map((match) => match[0].slice(5)))
    .map((name, index, all) => (all.indexOf(name) === index ? name : ''))
    .filter(Boolean);
}

function summaryOf(text: string) {
  return text.replace(/^@\w[\s\S]*$/m, '').trim();
}

/** Text of a JSDoc tag such as `@default`, trimmed, or undefined when the prop has no such tag. An empty tag gives an empty string. */
function tagText(checker: ts.TypeChecker, prop: ts.Symbol, tagName: string): string | undefined {
  const tag = prop.getJsDocTags(checker).find((candidate) => candidate.name === tagName);
  if (tag === undefined) {
    return undefined;
  }
  return ts.displayPartsToString(tag.text ?? []).trim();
}

function propDoc(checker: ts.TypeChecker, prop: ts.Symbol, location: ts.Node): PropDoc {
  const optional = (prop.flags & ts.SymbolFlags.Optional) !== 0;
  const declared = prop.valueDeclaration;
  const typeNode =
    declared !== undefined &&
    (ts.isPropertySignature(declared) || ts.isPropertyDeclaration(declared))
      ? declared.type
      : undefined;
  const type = checker.getTypeOfSymbolAtLocation(prop, location);
  const printed =
    typeNode?.getText().replace(/\s+/g, ' ') ??
    checker.typeToString(
      optional ? checker.getNonNullableType(type) : type,
      undefined,
      ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
    );
  // A `@default` without text means no default; a bare `@deprecated` still marks the prop.
  const defaultValue = tagText(checker, prop, 'default') || undefined;
  const deprecatedText = tagText(checker, prop, 'deprecated');
  return {
    ...(defaultValue === undefined ? {} : { default: defaultValue }),
    ...(deprecatedText === undefined ? {} : { deprecated: deprecatedText }),
    description: summaryOf(ts.displayPartsToString(prop.getDocumentationComment(checker))),
    name: prop.getName(),
    required: !optional,
    type: printed,
  };
}

interface ComponentSignature {
  declaration: ts.Declaration;
  propsType: ts.Type | undefined;
}

/** The declaration and props type of an exported function that renders an element. */
function componentSignature(
  checker: ts.TypeChecker,
  symbol: ts.Symbol,
): ComponentSignature | undefined {
  const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  const declaration = target.valueDeclaration ?? target.declarations?.[0];
  if (declaration === undefined) {
    return undefined;
  }
  const signature = checker.getTypeOfSymbolAtLocation(target, declaration).getCallSignatures()[0];
  if (
    signature === undefined ||
    !/Element|ReactNode/.test(checker.typeToString(signature.getReturnType()))
  ) {
    return undefined;
  }
  const parameter = signature.getParameters()[0];
  return {
    declaration,
    propsType:
      parameter === undefined
        ? undefined
        : checker.getTypeOfSymbolAtLocation(parameter, declaration),
  };
}

/** Source file of a declaration in `dist/`, as `src/...tsx` or, for plain modules, `src/...ts`. */
function sourcePathOf(root: string, declaration: ts.Declaration) {
  const source = relative(root, declaration.getSourceFile().fileName)
    .replace(/^dist[\\/]/, 'src/')
    .replace(/\.d\.ts$/, '.tsx')
    .replaceAll('\\', '/');
  return existsSync(resolve(root, source)) ? source : source.replace(/\.tsx$/, '.ts');
}

function componentDoc(
  checker: ts.TypeChecker,
  symbol: ts.Symbol,
  root: string,
  subpath: string,
): ComponentPropsDoc | undefined {
  const component = componentSignature(checker, symbol);
  if (component === undefined) {
    return undefined;
  }
  const { declaration, propsType } = component;
  const baseTypes = baseTypesOf(
    propsType?.aliasSymbol?.declarations?.[0] ?? propsType?.getSymbol()?.declarations?.[0],
  );
  const element = nativeElementOf(baseTypes);
  return {
    ...(element === undefined ? {} : { element }),
    excludedAttributes: excludedAttributesOf(baseTypes),
    file: sourcePathOf(root, declaration),
    omitted: firstOmitted(baseTypes),
    props: propsOf(checker, propsType, declaration),
    subpath,
  };
}

/** Own props of a component, required first, without the ones React's types declare. */
function propsOf(
  checker: ts.TypeChecker,
  propsType: ts.Type | undefined,
  declaration: ts.Declaration,
) {
  return (propsType?.getProperties() ?? [])
    .filter((prop) => !(prop.declarations ?? []).every(isReactTypes))
    .map((prop) => propDoc(checker, prop, declaration))
    .toSorted((a, b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name));
}

function programFor(entries: string[]) {
  return ts.createProgram(entries, {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    noEmit: true,
    skipLibCheck: true,
    strict: true,
    target: ts.ScriptTarget.ES2022,
  });
}

/** Component docs of one `dist/<subpath>/index.d.ts`, as `[export name, doc]` pairs. */
function entryDocs(
  program: ts.Program,
  root: string,
  entry: string,
): [string, ComponentPropsDoc][] {
  const checker = program.getTypeChecker();
  const subpath = relative(resolve(root, 'dist'), dirname(entry));
  const source = program.getSourceFile(entry);
  const moduleSymbol = source === undefined ? undefined : checker.getSymbolAtLocation(source);
  if (subpath === 'icons' || moduleSymbol === undefined) {
    return [];
  }
  return checker
    .getExportsOfModule(moduleSymbol)
    .filter((symbol) => /^[A-Z]/.test(symbol.getName()))
    .flatMap((symbol) => {
      const doc = componentDoc(checker, symbol, root, subpath);
      return doc === undefined ? [] : [[symbol.getName(), doc] as [string, ComponentPropsDoc]];
    });
}

/** Props of every exported component, keyed by export name, read from the package's `dist/<subpath>/index.d.ts`. */
export function readComponentProps(
  root: string = packageRoot(),
): Record<string, ComponentPropsDoc> {
  const entries = globSync('dist/*/index.d.ts', { cwd: root })
    .map((file) => resolve(root, file))
    .toSorted();
  const program = programFor(entries);
  return Object.fromEntries(entries.flatMap((entry) => entryDocs(program, root, entry)));
}
