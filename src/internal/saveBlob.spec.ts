import { saveBlob, saveGeneratedFile } from './saveBlob';

function stubObjectUrls() {
  const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:mock-url');
  const revokeObjectURL = vi.fn<(url: string) => void>();
  Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectURL });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectURL });
  return { createObjectURL, revokeObjectURL };
}

describe('saveBlob', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('clicks an anchor named after the file and revokes the object URL', () => {
    const { createObjectURL, revokeObjectURL } = stubObjectUrls();
    const clicked: Array<{ download: string; href: string }> = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click(
      this: HTMLAnchorElement,
    ) {
      clicked.push({ download: this.download, href: this.href });
    });
    const blob = new Blob(['a,b']);

    saveBlob(blob, 'rows.csv');

    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(clicked).toEqual([{ download: 'rows.csv', href: 'blob:mock-url' }]);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
    expect(document.querySelector('a[download]')).toBeNull();
  });

  it('revokes the object URL when the click throws', () => {
    const { revokeObjectURL } = stubObjectUrls();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(() => saveBlob(new Blob(['x']), 'x.txt')).toThrow('blocked');
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
  });

  it('resolves to failed when the file cannot be built', async () => {
    stubObjectUrls();
    const result = await saveGeneratedFile(() => Promise.reject(new Error('no data')), 'x.csv');

    expect(result).toBe('failed');
  });

  it('resolves to saved after the file is built and saved', async () => {
    stubObjectUrls();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);

    const result = await saveGeneratedFile(() => Promise.resolve(new Blob(['x'])), 'x.csv');

    expect(result).toBe('saved');
  });
});
