import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { DocsSearch } from './DocsSearch';

vi.mock('virtual:search-index', () => ({
  default: [{ path: '/theming/', text: 'Palette tokens for the docs.' }],
}));

function renderSearch() {
  const router = createMemoryRouter(
    [
      {
        element: (
          <>
            <DocsSearch />
            <input aria-label="Notes" />
          </>
        ),
        path: '/',
      },
      { element: <p>Theming page</p>, path: '/theming/' },
      { element: <p>Combobox page</p>, path: '/components/combobox/' },
    ],
    { initialEntries: ['/'] },
  );
  render(<RouterProvider router={router} />);
  return screen.getByRole('combobox', { name: 'Search docs' });
}

describe('DocsSearch', () => {
  it('focuses the field with / and Ctrl+K', () => {
    const input = renderSearch();

    fireEvent.keyDown(document, { key: '/' });
    expect(input).toHaveFocus();

    act(() => input.blur());
    fireEvent.keyDown(document, { ctrlKey: true, key: 'k' });
    expect(input).toHaveFocus();
  });

  it('ignores / while the user types in another field', () => {
    const input = renderSearch();
    const notes = screen.getByRole('textbox', { name: 'Notes' });

    notes.focus();
    fireEvent.keyDown(notes, { key: '/' });

    expect(notes).toHaveFocus();
    expect(input).not.toHaveFocus();
  });

  it('lists matching pages with their group and says so when nothing matches', () => {
    const input = renderSearch();

    fireEvent.change(input, { target: { value: 'theming' } });
    expect(screen.getAllByRole('option')[0]).toHaveTextContent(/Theming\s*Guides/);

    fireEvent.change(input, { target: { value: 'zzqx' } });
    expect(screen.getByText('No results')).toBeInTheDocument();
  });

  it('lists text-only matches under a Page text heading', async () => {
    const input = renderSearch();

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'tokens for the' } });

    expect(await screen.findByText('Page text')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Theming/ })).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1));
  });

  it('opens the highlighted match with ArrowDown and Enter, then clears the field', () => {
    const input = renderSearch();

    fireEvent.change(input, { target: { value: 'theming' } });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(screen.getByText('Theming page')).toBeInTheDocument();
    expect(input).toHaveValue('');
  });

  it('opens the first match on Enter when nothing is highlighted', () => {
    const input = renderSearch();

    fireEvent.change(input, { target: { value: 'combobox' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(screen.getByText('Combobox page')).toBeInTheDocument();
  });

  it('opens a match when it is clicked', () => {
    const input = renderSearch();

    fireEvent.change(input, { target: { value: 'combobox' } });
    fireEvent.click(screen.getByRole('option', { name: /Combobox/ }));

    expect(screen.getByText('Combobox page')).toBeInTheDocument();
    expect(input).toHaveValue('');
  });

  it('opens the mobile field from its button and returns focus to the button on Escape', () => {
    const input = renderSearch();
    const toggle = screen.getByRole('button', { name: 'Search docs' });
    const frame = input.parentElement?.parentElement as HTMLElement;

    expect(frame).toHaveClass('hidden');
    fireEvent.click(toggle);

    expect(frame).not.toHaveClass('hidden');
    expect(input).toHaveFocus();
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(toggle).toHaveFocus();
    expect(frame).toHaveClass('hidden');
  });

  it('ignores the shortcuts while a dialog is open over the field', () => {
    const input = renderSearch();
    const frame = input.parentElement?.parentElement as HTMLElement;
    const dialog = document.createElement('dialog');
    dialog.setAttribute('open', '');
    dialog.innerHTML = '<button type="button">Browse</button>';
    document.body.append(dialog);
    const browse = dialog.querySelector('button') as HTMLButtonElement;

    browse.focus();
    fireEvent.keyDown(browse, { key: '/' });

    expect(frame).toHaveClass('hidden');
    expect(input).not.toHaveFocus();
    dialog.remove();
  });

  it('keeps the mobile field open on Escape during IME composition', () => {
    const input = renderSearch();
    const frame = input.parentElement?.parentElement as HTMLElement;

    fireEvent.click(screen.getByRole('button', { name: 'Search docs' }));
    fireEvent.keyDown(input, { isComposing: true, key: 'Escape' });

    expect(frame).not.toHaveClass('hidden');
  });

  it('collapses the mobile field when focus leaves it', () => {
    const input = renderSearch();
    const frame = input.parentElement?.parentElement as HTMLElement;

    fireEvent.click(screen.getByRole('button', { name: 'Search docs' }));
    act(() => input.blur());

    expect(frame).toHaveClass('hidden');
  });
});
