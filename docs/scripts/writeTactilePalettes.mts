/**
 * Rewrites src/tactile-palettes.css, the Tactile overlay of the built-in palettes.
 *
 *   node scripts/writeTactilePalettes.mts
 */
import { writeFile } from 'node:fs/promises';
import { runnerImport } from 'vite';

const OUTPUT = 'src/tactile-palettes.css';

type OverlayModule = { tactilePalettesCss: () => string };

async function main() {
  const { module } = await runnerImport<OverlayModule>('./src/app/theme/tactilePalettes.ts');
  await writeFile(OUTPUT, module.tactilePalettesCss());
}

await main();
