import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

// Tailwind's fixed shadow scale ignores the theme, so Tactile and dark palettes cannot reach it.
const RAW_SHADOW = /(?:^|[\s'"`:])(shadow(?:-(?:sm|md|lg|xl|2xl|inner))?)(?=[\s'"`]|$)/m;

function componentFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      return componentFiles(path);
    }
    if (entry.name.endsWith('.tsx') && !entry.name.includes('.spec.')) {
      return [path];
    }
    return [];
  });
}

describe('component depth', () => {
  it('takes every shadow from a theme token, not the Tailwind shadow scale', () => {
    const offenders = componentFiles('src').flatMap((path) => {
      const match = RAW_SHADOW.exec(readFileSync(path, 'utf8'));
      return match ? [`${relative('src', path)}: ${match[1]}`] : [];
    });

    expect(offenders).toEqual([]);
  });

  it('flags the raw scale', () => {
    for (const className of ['shadow', 'shadow-lg', 'max-md:shadow-xl', 'shadow-inner']) {
      expect(RAW_SHADOW.test(`'card ${className}'`)).toBe(true);
    }
    for (const className of [
      'shadow-none',
      'shadow-(--elevation-3)',
      'shadow-[inset_0_1px_0_red]',
    ]) {
      expect(RAW_SHADOW.test(`'card ${className}'`)).toBe(false);
    }
  });
});
