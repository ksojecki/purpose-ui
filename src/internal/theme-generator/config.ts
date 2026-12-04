import {
  RADIUS_PRESETS,
  SCHEMES,
  SEED_ROLES,
  STATUS_ROLES,
  type ContrastTarget,
  type HeadingColor,
  type NavbarColor,
  type NavbarStyle,
  type RadiusPreset,
  type Scheme,
  type SeedRole,
  type StatusRole,
} from './roles';
import { isHexColor, normalizeHex } from '../hex';
import { HARMONY_SCHEMES, harmonySeeds, type ThemeHarmony } from './harmony';
import { isObject, isOneOf, unknownKeys, type Issues } from './configChecks';
import { parseLayout } from './layoutConfig';
import { THEME_TOKENS } from './tokens';

export * from './roles';
export { HARMONY_SCHEMES, harmonySeeds, type HarmonyScheme, type ThemeHarmony } from './harmony';
export { isHexColor, normalizeHex } from '../hex';

export { isOneOf } from './configChecks';

export const THEME_CONFIG_VERSION = 1;
export const THEME_CONFIG_SCHEMA_URL = 'https://sojecki.pl/ui/theme-config.schema.json';

/** Corner radii in rem. */
export interface RadiusValues {
  selector: number;
  field: number;
  box: number;
}

export interface ThemeShape {
  /** @default 'soft' */
  radius?: RadiusPreset | RadiusValues;
  /** Border width in px. @default 1 */
  border?: 1 | 2;
}

/** Contents of a `purpose-ui.theme.json` file. */
export interface ThemeConfig {
  $schema?: string;
  version: 1;
  /** Light theme name; the dark theme is `<name>-dark`. */
  name: string;
  /** Base colour and scheme that derive every seed missing from `colors`. */
  harmony?: ThemeHarmony;
  /** Seed colours as hex. Status colours default to the generic palette's hues. */
  colors: Record<SeedRole, string> & Partial<Record<StatusRole, string>>;
  /** @default 'AA' */
  contrast?: ContrastTarget;
  /** How strongly base surfaces take neutral's hue, 0 to 100. @default 25 */
  tint?: number;
  /** Page-coloured (`plain`), pale (`light`) or dark (`strong`) navbar. @default 'plain' */
  navbar?: NavbarStyle;
  /** Seed whose hue colours the navbar. @default 'neutral' */
  navbarColor?: NavbarColor;
  /**
   * Seed whose ink colours section titles, eyebrows, side nav titles and the side nav marker.
   * `neutral` keeps the palette's own text colours. @default 'neutral'
   */
  headingColor?: HeadingColor;
  shape?: ThemeShape;
  /** Token values (names without `--`) used verbatim instead of the derived ones. */
  overrides?: Partial<Record<Scheme, Record<string, string>>>;
}

/**
 * A theme config as written. With `harmony`, `colors` and each seed are optional, and a seed
 * present in `colors` is pinned. `parseThemeConfig` turns it into a `ThemeConfig`.
 */
export interface ThemeConfigInput extends Omit<ThemeConfig, 'colors'> {
  colors?: Partial<Record<SeedRole | StatusRole, string>>;
}

export interface ThemeConfigIssue {
  /** JSON path of the invalid field, such as `colors.primary`. Empty for the document itself. */
  path: string;
  message: string;
}

export class ThemeConfigError extends Error {
  readonly issues: ThemeConfigIssue[];

  constructor(issues: ThemeConfigIssue[]) {
    super(
      `Invalid theme config:\n${issues.map((issue) => `  ${issue.path || '(root)'}: ${issue.message}`).join('\n')}`,
    );
    this.name = 'ThemeConfigError';
    this.issues = issues;
  }
}

/** Seeds of the built-in `generic` palette. */
export const defaultThemeConfig: ThemeConfig = {
  $schema: THEME_CONFIG_SCHEMA_URL,
  version: 1,
  name: 'custom',
  colors: {
    primary: '#2f6b7a',
    secondary: '#5a5f9a',
    accent: '#a65f33',
    neutral: '#2f3742',
  },
  contrast: 'AA',
  shape: { radius: 'soft', border: 1 },
};

const NAME = /^[a-z][a-z0-9-]*$/;
const TOP_LEVEL_KEYS = [
  '$schema',
  'version',
  'name',
  'harmony',
  'colors',
  'contrast',
  'tint',
  'navbar',
  'navbarColor',
  'headingColor',
  'shape',
  'overrides',
];
const COLOR_KEYS: readonly string[] = [...SEED_ROLES, ...STATUS_ROLES];

function parseName(value: unknown, issues: Issues) {
  if (typeof value === 'string' && NAME.test(value) && !value.endsWith('-dark')) {
    return value;
  }
  issues.push({
    path: 'name',
    message:
      'Expected lowercase letters, digits and hyphens, starting with a letter and not ending in "-dark".',
  });
  return '';
}

function parseHarmony(value: unknown, issues: Issues): ThemeHarmony | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (!isObject(value)) {
    issues.push({ path: 'harmony', message: 'Expected an object with base and scheme.' });
    return undefined;
  }
  unknownKeys(value, ['base', 'scheme'], 'harmony', issues);
  const { base, scheme } = value;
  if (!isHexColor(base)) {
    issues.push({ path: 'harmony.base', message: 'Expected a hex colour such as #2f6b7a.' });
  }
  if (!isOneOf(HARMONY_SCHEMES, scheme)) {
    issues.push({
      path: 'harmony.scheme',
      message: `Expected one of ${HARMONY_SCHEMES.join(', ')}.`,
    });
  }
  return isHexColor(base) && isOneOf(HARMONY_SCHEMES, scheme)
    ? { base: normalizeHex(base), scheme }
    : undefined;
}

function parseColors(value: unknown, seedsRequired: boolean, issues: Issues) {
  if (value === undefined && !seedsRequired) {
    return {};
  }
  if (!isObject(value)) {
    issues.push({
      path: 'colors',
      message: 'Expected an object with primary, secondary, accent and neutral.',
    });
    return {};
  }
  unknownKeys(value, COLOR_KEYS, 'colors', issues);
  return parseColorValues(value, seedsRequired, issues);
}

function parseColorValues(value: Record<string, unknown>, seedsRequired: boolean, issues: Issues) {
  const colors: Record<string, string> = {};
  for (const role of COLOR_KEYS) {
    const color = value[role];
    if (isHexColor(color)) {
      colors[role] = normalizeHex(color);
    } else if (color !== undefined || (seedsRequired && isOneOf(SEED_ROLES, role))) {
      issues.push({ path: `colors.${role}`, message: 'Expected a hex colour such as #2f6b7a.' });
    }
  }
  return colors;
}

function parseSeeds(input: Record<string, unknown>, issues: Issues) {
  const harmony = parseHarmony(input.harmony, issues);
  const pinned = parseColors(input.colors, input.harmony === undefined, issues);
  const derived = harmony
    ? harmonySeeds(harmony.base, harmony.scheme)
    : { primary: '', secondary: '', accent: '', neutral: '' };
  return { harmony, colors: { ...derived, ...pinned } };
}

function parseContrast(value: unknown, issues: Issues): ContrastTarget | undefined {
  if (value === undefined || isOneOf(['AA', 'AAA'] as const, value)) {
    return value;
  }
  issues.push({ path: 'contrast', message: 'Expected "AA" or "AAA".' });
  return undefined;
}

/** Tint used when a config leaves it out. */
export const DEFAULT_TINT = 25;

function parseTint(value: unknown, issues: Issues): number | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 100) {
    return value;
  }
  issues.push({ path: 'tint', message: 'Expected a whole number from 0 to 100.' });
  return undefined;
}

function parseRadiusSize(key: keyof RadiusValues, size: unknown, issues: Issues) {
  if (typeof size === 'number' && Number.isFinite(size) && size >= 0 && size <= 4) {
    return size;
  }
  issues.push({ path: `shape.radius.${key}`, message: 'Expected a size in rem from 0 to 4.' });
  return 0;
}

function parseRadius(value: unknown, issues: Issues): ThemeShape['radius'] {
  if (value === undefined || isOneOf(RADIUS_PRESETS, value)) {
    return value;
  }
  if (!isObject(value)) {
    issues.push({
      path: 'shape.radius',
      message: 'Expected "sharp", "soft", "round" or { selector, field, box } in rem.',
    });
    return undefined;
  }
  unknownKeys(value, ['selector', 'field', 'box'], 'shape.radius', issues);
  return {
    selector: parseRadiusSize('selector', value.selector, issues),
    field: parseRadiusSize('field', value.field, issues),
    box: parseRadiusSize('box', value.box, issues),
  };
}

function parseShape(value: unknown, issues: Issues): ThemeShape | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (!isObject(value)) {
    issues.push({ path: 'shape', message: 'Expected an object with radius and border.' });
    return undefined;
  }
  unknownKeys(value, ['radius', 'border'], 'shape', issues);
  const border = value.border;
  if (border !== undefined && !isOneOf([1, 2] as const, border)) {
    issues.push({ path: 'shape.border', message: 'Expected 1 or 2 (px).' });
  }
  return {
    ...(value.radius === undefined ? {} : { radius: parseRadius(value.radius, issues) }),
    ...(isOneOf([1, 2] as const, border) ? { border } : {}),
  };
}

function parseSchemeOverrides(scheme: Scheme, values: unknown, issues: Issues) {
  if (!isObject(values)) {
    issues.push({ path: `overrides.${scheme}`, message: 'Expected an object of token values.' });
    return {};
  }
  const parsed: Record<string, string> = {};
  for (const [token, value] of Object.entries(values)) {
    const path = `overrides.${scheme}.${token}`;
    if (!isOneOf(THEME_TOKENS, token)) {
      issues.push({ path, message: 'Not a generated token, such as color-primary or navbar-bg.' });
    } else if (typeof value !== 'string' || !value.trim() || /[;{}]/.test(value)) {
      issues.push({ path, message: 'Expected a CSS value without ";", "{" or "}".' });
    } else {
      parsed[token] = value.trim();
    }
  }
  return parsed;
}

function parseOverrides(value: unknown, issues: Issues): ThemeConfig['overrides'] {
  if (value === undefined) {
    return undefined;
  }
  if (!isObject(value)) {
    issues.push({ path: 'overrides', message: 'Expected an object with light and dark.' });
    return undefined;
  }
  unknownKeys(value, SCHEMES, 'overrides', issues);
  return Object.fromEntries(
    SCHEMES.filter((scheme) => value[scheme] !== undefined).map((scheme) => [
      scheme,
      parseSchemeOverrides(scheme, value[scheme], issues),
    ]),
  );
}

function parseHeader(input: Record<string, unknown>, issues: Issues) {
  unknownKeys(input, TOP_LEVEL_KEYS, '', issues);
  if (input.version !== THEME_CONFIG_VERSION) {
    issues.push({
      path: 'version',
      message: `This package version supports config version ${THEME_CONFIG_VERSION}.`,
    });
  }
  if (input.$schema !== undefined && typeof input.$schema !== 'string') {
    issues.push({ path: '$schema', message: 'Expected a URL string.' });
  }
  return typeof input.$schema === 'string' ? { $schema: input.$schema } : {};
}

/**
 * Validates a parsed JSON value as a theme config. Throws `ThemeConfigError` listing every invalid field.
 *
 * @example
 * ```ts
 * const config = parseThemeConfig(JSON.parse(await readFile('purpose-ui.theme.json', 'utf8')));
 * ```
 */
export function parseThemeConfig(input: unknown): ThemeConfig {
  if (!isObject(input)) {
    throw new ThemeConfigError([{ path: '', message: 'Expected a JSON object.' }]);
  }
  const issues: Issues = [];
  const header = parseHeader(input, issues);
  const name = parseName(input.name, issues);
  const { harmony, colors } = parseSeeds(input, issues);
  const contrast = parseContrast(input.contrast, issues);
  const tint = parseTint(input.tint, issues);
  const layout = parseLayout(input, issues);
  const shape = parseShape(input.shape, issues);
  const overrides = parseOverrides(input.overrides, issues);
  if (issues.length > 0) {
    throw new ThemeConfigError(issues);
  }
  return {
    ...header,
    version: THEME_CONFIG_VERSION,
    name,
    ...(harmony ? { harmony } : {}),
    colors,
    ...(contrast ? { contrast } : {}),
    ...(tint === undefined ? {} : { tint }),
    ...layout,
    ...(shape ? { shape } : {}),
    ...(overrides ? { overrides } : {}),
  };
}
