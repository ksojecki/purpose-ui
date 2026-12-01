const UNITS = [
  { unit: 'megabyte', bytes: 1024 * 1024 },
  { unit: 'kilobyte', bytes: 1024 },
] as const;

/** File size in the user's locale: bytes below 1 KB, then KB and MB with at most one decimal. */
export function formatFileSize(bytes: number, locale?: string): string {
  const match = UNITS.find(({ bytes: size }) => bytes >= size);
  if (!match) {
    return `${new Intl.NumberFormat(locale).format(bytes)} B`;
  }
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: match.unit,
    unitDisplay: 'short',
    maximumFractionDigits: 1,
  }).format(bytes / match.bytes);
}
