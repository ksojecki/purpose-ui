import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');

describe('docs', () => {
  it('serves the same theme config schema as the package', () => {
    expect(readFileSync(resolve(ROOT, 'docs/public/theme-config.schema.json'), 'utf8')).toBe(
      readFileSync(resolve(ROOT, 'theme-config.schema.json'), 'utf8'),
    );
  });
});
