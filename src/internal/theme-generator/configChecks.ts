import type { ThemeConfigIssue } from './config';

export type Issues = ThemeConfigIssue[];

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isOneOf<T extends string | number>(
  values: readonly T[],
  value: unknown,
): value is T {
  return values.some((candidate) => candidate === value);
}

export function unknownKeys(
  value: Record<string, unknown>,
  allowed: readonly string[],
  path: string,
  issues: Issues,
) {
  for (const key of Object.keys(value).filter((name) => !allowed.includes(name))) {
    issues.push({ path: path ? `${path}.${key}` : key, message: 'Unknown field.' });
  }
}
