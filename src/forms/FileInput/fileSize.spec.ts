import { formatFileSize } from './fileSize';

describe('formatFileSize', () => {
  it('formats bytes, kilobytes and megabytes', () => {
    expect(formatFileSize(0, 'en')).toBe('0 B');
    expect(formatFileSize(12 * 1024, 'en')).toBe('12 kB');
    expect(formatFileSize(2_097_152, 'en')).toBe('2 MB');
    expect(formatFileSize(1_572_864, 'en')).toBe('1.5 MB');
  });
});
