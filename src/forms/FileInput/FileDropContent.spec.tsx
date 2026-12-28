import { fireEvent, screen } from '@testing-library/react';
import { render } from '../../internal/renderWithIcons';
import { FileInput } from './FileInput';

const csv = new File(['a,b'], 'ledger.csv', { type: 'text/csv' });

function fakeFiles(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, 'files', { configurable: true, writable: true, value: files });
}

function zoneOf(input: HTMLElement) {
  return input.parentElement as HTMLElement;
}

describe('FileInput requirements and zone styling', () => {
  it('shows file requirements inside the drop zone and wires them into described-by', () => {
    render(
      <FileInput
        aria-describedby="extra"
        hint="Used on invoices."
        label="Statement"
        requirements="CSV up to 5 MB."
      />,
    );

    const input = screen.getByLabelText<HTMLInputElement>('Statement');
    const zone = zoneOf(input);
    const requirements = screen.getByText('CSV up to 5 MB.');
    const hint = screen.getByText('Used on invoices.');

    expect(zone.contains(requirements)).toBe(true);
    expect(zone.contains(hint)).toBe(false);
    expect(input.getAttribute('aria-describedby')).toBe(`extra ${requirements.id} ${hint.id}`);

    fakeFiles(input, [csv]);
    fireEvent.change(input);
    expect(screen.queryByText('CSV up to 5 MB.')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBe(`extra ${hint.id}`);

    fakeFiles(input, []);
    fireEvent.click(screen.getByRole('button', { name: 'Remove file' }));
    expect(screen.getByText('CSV up to 5 MB.')).toBeTruthy();
    expect(input.getAttribute('aria-describedby')).toContain(requirements.id);
  });

  it('shows requirements in compact sizes inside the row', () => {
    render(<FileInput controlSize="sm" label="Photo" requirements="PNG or JPEG up to 5 MB." />);
    const zone = zoneOf(screen.getByLabelText('Photo'));

    expect(zone.contains(screen.getByText('PNG or JPEG up to 5 MB.'))).toBe(true);
    expect(zone.className).not.toContain('flex-col');
  });

  it('uses a solid bordered well instead of a dashed border', () => {
    render(<FileInput aria-label="Statement" />);
    const zone = zoneOf(screen.getByLabelText('Statement'));

    expect(zone.className).toContain('purpose-file-zone');
    expect(zone.className).toContain('border');
    expect(zone.className).not.toContain('border-dashed');
  });
});
