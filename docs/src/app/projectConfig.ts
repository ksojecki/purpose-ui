import packageJson from '@ksojecki/purpose-ui/package.json';

export const BRAND = 'Purpose UI';
export const REPOSITORY_URL = 'https://github.com/ksojecki/purpose-ui';
export const PACKAGE_VERSION: string = packageJson.version;

/** Router basename from Vite's `base` (`UI_DOCS_BASE`), without the trailing slash. */
export const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
