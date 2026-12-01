function parse(version: string) {
  const [core, prerelease] = version.split('-', 2);
  return { core: core.split('.').map(Number), prerelease };
}

/** Semver precedence for `major.minor.patch[-prerelease]`, enough for the library's own versions. */
export function isNewerVersion(candidate: string, current: string): boolean {
  const a = parse(candidate);
  const b = parse(current);
  for (let index = 0; index < 3; index += 1) {
    if (a.core[index] !== b.core[index]) {
      return a.core[index] > b.core[index];
    }
  }
  if (a.prerelease === undefined || b.prerelease === undefined) {
    return a.prerelease === undefined && b.prerelease !== undefined;
  }
  return a.prerelease.localeCompare(b.prerelease, 'en', { numeric: true }) > 0;
}
