import packageJson from '@ksojecki/purpose-ui/package.json';

export const BRAND = 'Purpose UI';
export const REPOSITORY_URL = 'https://github.com/ksojecki/purpose-ui';
export const PACKAGE_VERSION: string = packageJson.version;

/** Router basename from Vite's `base` (`UI_DOCS_BASE`), without the trailing slash. */
export const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export type DocsChannel = 'next' | 'stable';
export const CHANNEL: DocsChannel = import.meta.env.UI_DOCS_CHANNEL === 'next' ? 'next' : 'stable';

/** Stable docs live at the base path, dev docs one level below it in `next/`. */
const stableBase = CHANNEL === 'next' ? basename.replace(/\/next$/, '') : basename;
export const STABLE_URL = `${import.meta.env.UI_DOCS_SITE}${stableBase === '/' ? '' : stableBase}/`;
export const NEXT_BASE = `${stableBase === '/' ? '' : stableBase}/next/`;
