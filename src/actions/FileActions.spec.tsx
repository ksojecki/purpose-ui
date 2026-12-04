import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DownloadButton } from './DownloadButton';
import { ExportMenu, type ExportFormat } from './ExportMenu';
import { ShareButton } from './ShareButton';

function deferred<T>() {
  const resolvers: Array<(value: T) => void> = [];
  const promise = new Promise<T>((resolve) => {
    resolvers.push(resolve);
  });
  return {
    promise,
    resolve: (value: T) => {
      for (const resolve of resolvers) {
        resolve(value);
      }
    },
  };
}

function stubFileSaving() {
  const saved: Array<{ download: string }> = [];
  Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: () => 'blob:mock' });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: () => undefined });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click(
    this: HTMLAnchorElement,
  ) {
    saved.push({ download: this.download });
  });
  return saved;
}

function setNavigatorMember(name: 'clipboard' | 'share', value: unknown) {
  Object.defineProperty(navigator, name, { configurable: true, value });
}

describe('DownloadButton', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders a static file as a link with the download attribute', () => {
    render(<DownloadButton filename="report.csv" href="/report.csv" label="Download CSV" />);

    const link = screen.getByRole('link', { name: 'Download CSV' });
    expect(link).toHaveAttribute('href', '/report.csv');
    expect(link).toHaveAttribute('download', 'report.csv');
  });

  it('names an icon-only link by its label', () => {
    render(<DownloadButton href="/report.csv" iconOnly label="Download report" />);

    expect(screen.getByRole('link', { name: 'Download report' })).toHaveAttribute('download', '');
  });

  it('shows loading while the file is built, then saves it under the filename', async () => {
    const saved = stubFileSaving();
    const file = deferred<Blob>();
    const onDownloadResult = vi.fn<(result: string) => void>();
    render(
      <DownloadButton
        filename="rows.csv"
        getFile={() => file.promise}
        onDownloadResult={onDownloadResult}
      />,
    );
    const button = screen.getByRole('button', { name: 'Download' });

    await act(async () => {
      fireEvent.click(button);
      await Promise.resolve();
    });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');

    await act(async () => {
      file.resolve(new Blob(['a']));
      await Promise.resolve();
    });

    await waitFor(() => expect(onDownloadResult).toHaveBeenCalledWith('saved'));
    expect(saved).toEqual([{ download: 'rows.csv' }]);
    expect(button).toBeEnabled();
    expect(screen.getByRole('status')).toHaveTextContent('Download complete');
  });

  it('ends loading and reports failed when getFile rejects', async () => {
    const saved = stubFileSaving();
    const onDownloadResult = vi.fn<(result: string) => void>();
    render(
      <DownloadButton
        filename="rows.csv"
        getFile={() => Promise.reject(new Error('no data'))}
        onDownloadResult={onDownloadResult}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Download' }));

    await waitFor(() => expect(onDownloadResult).toHaveBeenCalledWith('failed'));
    expect(saved).toEqual([]);
    expect(screen.getByRole('button', { name: 'Download' })).toBeEnabled();
    expect(screen.getByRole('status')).toHaveTextContent('Download failed');
  });
});

function renderMenu(formats: ExportFormat[], onExportResult?: () => void) {
  return render(<ExportMenu formats={formats} onExportResult={onExportResult} />);
}

describe('ExportMenu', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens from the trigger and offers one item per format', () => {
    renderMenu([
      { label: 'CSV', filename: 'rows.csv', getFile: () => Promise.resolve(new Blob()) },
      { label: 'JSON', filename: 'rows.json', getFile: () => Promise.resolve(new Blob()) },
    ]);

    const trigger = screen.getByRole('button', { name: 'Export' });
    expect(trigger).toHaveAttribute('popovertarget');
    expect(screen.getByRole('button', { name: 'CSV', hidden: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'JSON', hidden: true })).toBeInTheDocument();
  });

  it('builds and saves the chosen format', async () => {
    const saved = stubFileSaving();
    const getCsv = vi.fn<() => Promise<Blob>>(() => Promise.resolve(new Blob(['a'])));
    const onExportResult = vi.fn<() => void>();
    renderMenu(
      [
        { label: 'CSV', filename: 'rows.csv', getFile: getCsv },
        { label: 'JSON', filename: 'rows.json', getFile: () => Promise.resolve(new Blob()) },
      ],
      onExportResult,
    );

    fireEvent.click(screen.getByRole('button', { name: 'CSV', hidden: true }));

    await waitFor(() => expect(onExportResult).toHaveBeenCalled());
    expect(getCsv).toHaveBeenCalledTimes(1);
    expect(saved).toEqual([{ download: 'rows.csv' }]);
    expect(screen.getByRole('status')).toHaveTextContent('Export complete');
  });

  it('reports a failed format', async () => {
    const saved = stubFileSaving();
    const onExportResult = vi.fn<() => void>();
    renderMenu(
      [{ label: 'PDF', filename: 'rows.pdf', getFile: () => Promise.reject(new Error('no')) }],
      onExportResult,
    );

    fireEvent.click(screen.getByRole('button', { name: 'PDF', hidden: true }));

    await waitFor(() => expect(onExportResult).toHaveBeenCalled());
    expect(saved).toEqual([]);
    expect(screen.getByRole('status')).toHaveTextContent('Export failed');
  });

  it('focuses the first format when the menu opens', () => {
    renderMenu([
      { label: 'CSV', filename: 'a.csv', getFile: () => Promise.resolve(new Blob()) },
      { label: 'JSON', filename: 'a.json', getFile: () => Promise.resolve(new Blob()) },
    ]);
    const panel = screen.getByRole('button', { name: 'CSV', hidden: true }).closest('[popover]');
    // jsdom has no popover, so the panel becomes a plain element and the toggle event is dispatched by hand.
    panel?.removeAttribute('popover');

    fireEvent(panel as Element, Object.assign(new Event('toggle'), { newState: 'open' }));

    expect(screen.getByRole('button', { name: 'CSV', hidden: true })).toHaveFocus();
  });

  it('moves focus between formats with the arrow keys, Home and End', () => {
    renderMenu([
      { label: 'CSV', filename: 'a.csv', getFile: () => Promise.resolve(new Blob()) },
      { label: 'JSON', filename: 'a.json', getFile: () => Promise.resolve(new Blob()) },
      { label: 'PDF', filename: 'a.pdf', getFile: () => Promise.resolve(new Blob()) },
    ]);
    const csv = screen.getByRole('button', { name: 'CSV', hidden: true });
    const json = screen.getByRole('button', { name: 'JSON', hidden: true });
    const pdf = screen.getByRole('button', { name: 'PDF', hidden: true });
    // jsdom has no showPopover and cannot focus inside a closed popover, so the panel becomes a plain element.
    csv.closest<HTMLElement>('[popover]')?.removeAttribute('popover');
    csv.focus();

    fireEvent.keyDown(csv, { key: 'ArrowDown' });
    expect(json).toHaveFocus();
    fireEvent.keyDown(json, { key: 'End' });
    expect(pdf).toHaveFocus();
    fireEvent.keyDown(pdf, { key: 'ArrowDown' });
    expect(csv).toHaveFocus();
    fireEvent.keyDown(csv, { key: 'ArrowUp' });
    expect(pdf).toHaveFocus();
    fireEvent.keyDown(pdf, { key: 'Home' });
    expect(csv).toHaveFocus();
  });
});

describe('ShareButton', () => {
  afterEach(() => {
    setNavigatorMember('share', undefined);
    setNavigatorMember('clipboard', undefined);
    vi.restoreAllMocks();
  });

  it('uses the share sheet when the browser has one', async () => {
    const share = vi.fn<(data: ShareData) => Promise<void>>(() => Promise.resolve());
    const onShareResult = vi.fn<(result: string) => void>();
    setNavigatorMember('share', share);
    render(
      <ShareButton onShareResult={onShareResult} title="Pancakes" url="https://example.com/1" />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Share' }));

    await waitFor(() => expect(onShareResult).toHaveBeenCalledWith('shared'));
    expect(share).toHaveBeenCalledWith({
      url: 'https://example.com/1',
      title: 'Pancakes',
      text: undefined,
    });
  });

  it('copies the link and announces it when there is no share sheet', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
    setNavigatorMember('share', undefined);
    setNavigatorMember('clipboard', { writeText });
    render(<ShareButton url="https://example.com/1" />);

    fireEvent.click(screen.getByRole('button', { name: 'Share' }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Link copied'));
    expect(writeText).toHaveBeenCalledWith('https://example.com/1');
  });

  it('does not report a cancelled share as a failure', async () => {
    const share = vi.fn<(data: ShareData) => Promise<void>>(() =>
      Promise.reject(new DOMException('cancelled', 'AbortError')),
    );
    const onShareResult = vi.fn<(result: string) => void>();
    setNavigatorMember('share', share);
    render(<ShareButton onShareResult={onShareResult} url="https://example.com/1" />);

    fireEvent.click(screen.getByRole('button', { name: 'Share' }));

    await waitFor(() => expect(share).toHaveBeenCalled());
    await act(async () => {
      await Promise.resolve();
    });
    expect(onShareResult).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('reports a failure when sharing and copying are both unavailable', async () => {
    const onShareResult = vi.fn<(result: string) => void>();
    setNavigatorMember('share', undefined);
    setNavigatorMember('clipboard', undefined);
    render(<ShareButton onShareResult={onShareResult} url="https://example.com/1" />);

    fireEvent.click(screen.getByRole('button', { name: 'Share' }));

    await waitFor(() => expect(onShareResult).toHaveBeenCalledWith('failed'));
    expect(screen.getByRole('status')).toHaveTextContent('Sharing failed');
  });
});
