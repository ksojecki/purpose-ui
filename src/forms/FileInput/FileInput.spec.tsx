import { act, createEvent, fireEvent, screen } from '@testing-library/react';
import { render } from '../../internal/renderWithIcons';
import type { ChangeEvent } from 'react';
import { FileInput } from './FileInput';

const csv = new File(['a,b'], 'ledger.csv', { type: 'text/csv' });
const png = new File(['x'], 'photo.png', { type: 'image/png' });

/** jsdom has no FileList constructor; stub `files` as an assignable property. */
function fakeFiles(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, 'files', { configurable: true, writable: true, value: files });
}

function pick(input: HTMLInputElement, files: File[]) {
  fakeFiles(input, files);
  fireEvent.change(input);
}

class DataTransferShim {
  files: File[] = [];
  items = { add: (file: File) => this.files.push(file) };
}

function zoneOf(input: HTMLElement) {
  return input.parentElement as HTMLElement;
}

function dropOn(target: Element, files: File[]) {
  const event = createEvent.drop(target, { dataTransfer: { files, types: ['Files'] } });
  fireEvent(target, event);
  return event;
}

describe('FileInput', () => {
  beforeEach(() => {
    vi.stubGlobal('DataTransfer', DataTransferShim);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders a native file input under a drop prompt', () => {
    render(<FileInput accept=".csv" label="Statement" />);

    const input = screen.getByLabelText<HTMLInputElement>('Statement');
    expect(input.type).toBe('file');
    expect(input.accept).toBe('.csv');
    expect(screen.getByText('Drag and drop a file here')).toBeTruthy();
    expect(screen.getByText('Choose file')).toBeTruthy();
  });

  it('lists picked files with their size and calls onChange with the native event', () => {
    const onChange = vi.fn<(event: ChangeEvent<HTMLInputElement>) => FileList | null>(
      (event) => event.currentTarget.files,
    );
    render(<FileInput aria-label="Statement" onChange={onChange} />);
    const input = screen.getByLabelText<HTMLInputElement>('Statement');

    pick(input, [csv]);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.results[0]?.value).toEqual([csv]);
    expect(screen.getAllByText('ledger.csv').length).toBeGreaterThan(0);
    expect(screen.getByText('3 B')).toBeTruthy();
    expect(screen.getByRole('list')).toHaveAttribute('role', 'list');
    expect(screen.queryByText('Drag and drop a file here')).toBeNull();
  });

  it('copies a drop on a child into the input and fires change', () => {
    const onChange = vi.fn<() => void>();
    render(<FileInput aria-label="Statement" accept=".csv,text/csv" onChange={onChange} />);
    const input = screen.getByLabelText<HTMLInputElement>('Statement');
    fakeFiles(input, []);

    const event = dropOn(screen.getByText('Drag and drop a file here'), [csv]);

    expect(event.defaultPrevented).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input.files).toEqual([csv]);
  });

  it('handles a drop on the input itself instead of leaving it to the browser', () => {
    const onChange = vi.fn<() => void>();
    render(<FileInput aria-label="Statement" accept=".csv" onChange={onChange} />);
    const input = screen.getByLabelText<HTMLInputElement>('Statement');
    const onInput = vi.fn<() => void>();
    input.addEventListener('input', onInput);
    fakeFiles(input, []);

    expect(fireEvent.dragOver(input, { dataTransfer: { types: ['Files'] } })).toBe(false);
    expect(dropOn(input, [csv]).defaultPrevented).toBe(true);
    expect(onInput).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input.files).toEqual([csv]);
  });

  it('keeps the selection when the caller cancels the drop', () => {
    const onChange = vi.fn<() => void>();
    render(
      <FileInput
        aria-label="Statement"
        onChange={onChange}
        onDrop={(event) => event.preventDefault()}
      />,
    );
    const input = screen.getByLabelText<HTMLInputElement>('Statement');
    fakeFiles(input, []);

    dropOn(input, [csv]);

    expect(onChange).not.toHaveBeenCalled();
    expect(input.files).toEqual([]);
  });

  it('ignores a drop without files and keeps the selection', () => {
    const onChange = vi.fn<() => void>();
    render(<FileInput aria-label="Statement" onChange={onChange} />);
    const input = screen.getByLabelText<HTMLInputElement>('Statement');
    pick(input, [csv]);

    dropOn(screen.getByRole('button', { name: 'Remove file' }), []);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input.files).toEqual([csv]);
    expect(screen.getByTitle('ledger.csv')).toBeTruthy();
  });

  it('highlights the zone while files are dragged over it', () => {
    render(<FileInput aria-label="Statement" />);
    const zone = zoneOf(screen.getByLabelText('Statement'));
    const prompt = screen.getByText('Drag and drop a file here');
    const dataTransfer = { types: ['Files'] };

    fireEvent.dragEnter(zone, { dataTransfer });
    fireEvent.dragEnter(prompt, { dataTransfer });
    fireEvent.dragLeave(prompt, { dataTransfer });
    expect(zone.dataset.dragging).toBe('true');
    expect(zone.className).toContain('border-primary');

    fireEvent.dragLeave(zone, { dataTransfer });
    expect(zone.dataset.dragging).toBeUndefined();
  });

  it('ignores drags and drops while disabled', () => {
    const onChange = vi.fn<() => void>();
    render(<FileInput aria-label="Statement" disabled onChange={onChange} />);
    const input = screen.getByLabelText('Statement');
    const zone = zoneOf(input);

    fireEvent.dragEnter(zone, { dataTransfer: { types: ['Files'] } });
    expect(zone.dataset.dragging).toBeUndefined();
    expect(dropOn(input, [csv]).defaultPrevented).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('ignores drops inside a disabled fieldset', () => {
    const onChange = vi.fn<() => void>();
    render(
      <fieldset disabled>
        <FileInput aria-label="Statement" onChange={onChange} />
      </fieldset>,
    );
    const input = screen.getByLabelText('Statement');
    const zone = zoneOf(input);

    fireEvent.dragEnter(zone, { dataTransfer: { types: ['Files'] } });
    expect(zone.dataset.dragging).toBeUndefined();
    dropOn(input, [csv]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('removes the selection and reports empty files', () => {
    const onChange = vi.fn<() => void>();
    render(<FileInput aria-label="Statement" onChange={onChange} />);
    const input = screen.getByLabelText<HTMLInputElement>('Statement');
    pick(input, [csv]);
    fakeFiles(input, []);

    fireEvent.click(screen.getByRole('button', { name: 'Remove file' }));

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('ledger.csv')).toBeNull();
    expect(screen.getByText('Drag and drop a file here')).toBeTruthy();
    expect(document.activeElement).toBe(input);
  });

  it('refuses a dropped file of another type with a message and onReject', () => {
    const onChange = vi.fn<() => void>();
    const onReject = vi.fn<(files: File[]) => void>();
    render(
      <FileInput aria-label="Statement" accept=".csv" onChange={onChange} onReject={onReject} />,
    );
    const input = screen.getByLabelText('Statement');

    const event = dropOn(input, [png]);

    expect(event.defaultPrevented).toBe(true);
    expect(onReject).toHaveBeenCalledWith([png]);
    expect(onChange).not.toHaveBeenCalled();
    const message = screen.getByText("This file type isn't accepted.");
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toContain(message.id);

    pick(input as HTMLInputElement, [csv]);
    expect(screen.queryByText("This file type isn't accepted.")).toBeNull();
  });

  it('keeps the caller error over the reject text', () => {
    render(<FileInput accept=".csv" aria-label="Statement" error="Pick a statement" />);

    dropOn(screen.getByLabelText('Statement'), [png]);

    expect(screen.getByText('Pick a statement')).toBeTruthy();
    expect(screen.queryByText("This file type isn't accepted.")).toBeNull();
  });

  it('refuses several files without multiple', () => {
    const onReject = vi.fn<(files: File[]) => void>();
    render(<FileInput aria-label="Statement" onReject={onReject} />);

    const event = dropOn(screen.getByText('Choose file'), [csv, png]);

    expect(event.defaultPrevented).toBe(true);
    expect(onReject).not.toHaveBeenCalled();
    expect(screen.queryByText('ledger.csv')).toBeNull();
  });

  it('reports a wrong type among several files without multiple', () => {
    const onReject = vi.fn<(files: File[]) => void>();
    render(<FileInput aria-label="Statement" accept=".csv" onReject={onReject} />);

    dropOn(screen.getByText('Choose file'), [csv, png]);

    expect(onReject).toHaveBeenCalledWith([png]);
    expect(screen.getByText("This file type isn't accepted.")).toBeTruthy();
  });

  it('takes translated text', () => {
    render(
      <FileInput
        accept=".csv"
        aria-label="Wyciąg"
        browseText="Wybierz plik"
        dropText="Przeciągnij plik tutaj"
        rejectText="Nieobsługiwany typ pliku."
        removeLabel="Usuń plik"
      />,
    );
    const input = screen.getByLabelText<HTMLInputElement>('Wyciąg');
    expect(screen.getByText('Przeciągnij plik tutaj')).toBeTruthy();
    expect(screen.getByText('Wybierz plik')).toBeTruthy();

    dropOn(input, [png]);
    expect(screen.getByText('Nieobsługiwany typ pliku.')).toBeTruthy();

    pick(input, [csv]);
    expect(screen.getByRole('button', { name: 'Usuń plik' })).toBeTruthy();
  });

  it('uses plural defaults with multiple and lists every file', () => {
    render(<FileInput aria-label="Receipts" multiple />);
    expect(screen.getByText('Drag and drop files here')).toBeTruthy();
    expect(screen.getByText('Choose files')).toBeTruthy();

    pick(screen.getByLabelText('Receipts'), [csv, png]);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Remove files' })).toBeTruthy();
  });

  it('re-reads the input after a form reset', () => {
    vi.useFakeTimers();
    render(
      <form data-testid="form">
        <FileInput aria-label="Statement" />
      </form>,
    );
    const input = screen.getByLabelText<HTMLInputElement>('Statement');
    const form = screen.getByTestId<HTMLFormElement>('form');
    pick(input, [csv]);

    form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    fireEvent.reset(form);
    act(() => vi.runAllTimers());
    expect(screen.queryByRole('listitem')).not.toBeNull();

    fakeFiles(input, []);
    fireEvent.reset(form);
    act(() => vi.runAllTimers());
    expect(screen.queryByRole('listitem')).toBeNull();
    vi.useRealTimers();
  });

  it('keeps label, hint and described-by wiring', () => {
    render(<FileInput aria-describedby="extra" hint="CSV only" label="Statement" />);

    const input = screen.getByLabelText('Statement');
    expect(input.getAttribute('aria-describedby')).toBe(`extra ${screen.getByText('CSV only').id}`);
  });

  it('forwards a ref to the input', () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<FileInput aria-label="Statement" ref={ref} />);

    expect(ref.current).toBe(screen.getByLabelText('Statement'));
  });

  it('runs a callback ref cleanup on unmount', () => {
    const cleanup = vi.fn<() => void>();
    const ref = vi.fn<(node: HTMLInputElement | null) => () => void>(() => cleanup);
    const { unmount } = render(<FileInput aria-label="Statement" ref={ref} />);

    unmount();

    expect(ref).toHaveBeenCalledTimes(1);
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('hides the whole zone with hidden', () => {
    render(<FileInput aria-label="Statement" hidden />);

    expect(zoneOf(screen.getByLabelText('Statement')).hidden).toBe(true);
  });

  it("keeps a caller's width class as the only width with fullWidth={false}", () => {
    render(<FileInput aria-label="Statement" className="w-96" fullWidth={false} />);

    const widths = zoneOf(screen.getByLabelText('Statement'))
      .className.split(' ')
      .filter((name) => name.startsWith('w-'));
    expect(widths).toEqual(['w-96']);
  });

  it('uses the compact row for small sizes and a stacked zone otherwise', () => {
    render(
      <>
        <FileInput aria-label="Small" controlSize="sm" />
        <FileInput aria-label="Large" controlSize="lg" fullWidth={false} />
      </>,
    );

    expect(zoneOf(screen.getByLabelText('Small')).className).not.toContain('flex-col');
    expect(zoneOf(screen.getByLabelText('Small')).className).toContain('w-full');
    expect(zoneOf(screen.getByLabelText('Large')).className).toContain('flex-col');
    expect(zoneOf(screen.getByLabelText('Large')).className).not.toContain('w-full');
    expect(zoneOf(screen.getByLabelText('Large')).className).toContain('inline-flex');
    expect(zoneOf(screen.getByLabelText('Large')).className).not.toMatch(/\bw-/);
  });

  it('clears the selection after onChange when clearOnSelect is set', () => {
    const pickedNames: string[] = [];
    render(
      <FileInput
        aria-label="Photos"
        clearOnSelect
        onChange={(event) => {
          for (const file of Array.from(event.currentTarget.files ?? [])) {
            pickedNames.push(file.name);
          }
        }}
      />,
    );
    const input = screen.getByLabelText<HTMLInputElement>('Photos');

    pick(input, [png]);

    expect(pickedNames).toEqual(['photo.png']);
    expect(input.value).toBe('');
    expect(screen.getByText('Drag and drop a file here')).toBeTruthy();
    expect(screen.queryByRole('listitem')).toBeNull();
  });
});
