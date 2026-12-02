import { fileMatchesAccept } from './fileAccept';

const file = (name: string, type = '') => new File(['x'], name, { type });

describe('fileMatchesAccept', () => {
  it('matches extensions case-insensitively and exact MIME types', () => {
    expect(fileMatchesAccept(file('ledger.CSV'), '.csv,text/csv')).toBe(true);
    expect(fileMatchesAccept(file('export', 'text/csv'), '.csv, text/csv')).toBe(true);
  });

  it('matches a type wildcard', () => {
    expect(fileMatchesAccept(file('photo.png', 'image/png'), 'image/*')).toBe(true);
    expect(fileMatchesAccept(file('notes.txt', 'text/plain'), 'image/*')).toBe(false);
  });

  it('accepts every file without an accept list', () => {
    expect(fileMatchesAccept(file('anything.bin'))).toBe(true);
    expect(fileMatchesAccept(file('anything.bin'), ' ')).toBe(true);
  });

  it('rejects a file matching nothing', () => {
    expect(fileMatchesAccept(file('photo.png', 'image/png'), '.csv,text/csv')).toBe(false);
  });
});
