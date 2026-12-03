/**
 * Recomputes the ink, chart and share tokens of the built-in palettes in themes/*.css.
 *
 *   node scripts/palette-tokens.mts           rewrite the palettes
 *   node scripts/palette-tokens.mts --check   exit 1 when a palette is out of date
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runnerImport } from 'vite';

const THEMES_DIR = 'themes';

type PaletteModule = { withDerivedTokens: (css: string) => string };

async function loadPaletteModule() {
  const { module } = await runnerImport<PaletteModule>(
    './src/internal/theme-generator/paletteTokens.ts',
  );
  return module;
}

async function paletteFiles() {
  const names = await readdir(THEMES_DIR);
  return names.filter((name) => name.endsWith('.css')).map((name) => join(THEMES_DIR, name));
}

async function main() {
  const check = process.argv.includes('--check');
  const { withDerivedTokens } = await loadPaletteModule();
  const stale: string[] = [];
  for (const file of await paletteFiles()) {
    const css = await readFile(file, 'utf8');
    const updated = withDerivedTokens(css);
    if (updated === css) {
      continue;
    }
    stale.push(file);
    if (!check) {
      await writeFile(file, updated);
    }
  }
  if (check && stale.length > 0) {
    console.error(`Out of date: ${stale.join(', ')}. Run node scripts/palette-tokens.mts.`);
    process.exitCode = 1;
    return;
  }
  console.log(stale.length > 0 ? `Updated ${stale.join(', ')}` : 'Palettes are up to date.');
}

await main();
