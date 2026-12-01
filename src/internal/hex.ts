const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** True for `#rgb`, `#rrggbb`, with or without the `#`. */
export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX.test(value);
}

/** `#rgb`, `rgb` or `#RRGGBB` → `#rrggbb`. */
export function normalizeHex(value: string) {
  const digits = value.replace('#', '').toLowerCase();
  return `#${digits.length === 3 ? [...digits].map((digit) => digit + digit).join('') : digits}`;
}
