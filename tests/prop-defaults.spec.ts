import { globSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { builtinResolvers, makeFsImporter, parse } from 'react-docgen';

const ROOT = resolve(import.meta.dirname, '..');

/** Props of exported components that have a destructuring default but no `@default` tag, which the published `.d.ts` would lose. */
function untaggedDefaults() {
  const files = globSync('src/*/**/*.tsx', { cwd: ROOT }).filter(
    (file) => !file.includes('.spec.') && !file.includes('/internal/'),
  );
  return files.flatMap((file) => {
    const path = resolve(ROOT, file);
    const docs = parse(readFileSync(path, 'utf8'), {
      filename: path,
      importer: makeFsImporter(),
      resolver: new builtinResolvers.FindExportedDefinitionsResolver(),
    });
    return docs.flatMap((doc) =>
      Object.entries(doc.props ?? {})
        .filter(([, prop]) => prop.defaultValue && !/^@default /m.test(prop.description ?? ''))
        .map(([name]) => `${doc.displayName}.${name} (${file})`),
    );
  });
}

describe('prop defaults', () => {
  it('tags every destructuring default with @default', () => {
    expect(untaggedDefaults()).toEqual([]);
  });
});
