import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { PropsTable } from './PropsTable';

function renderTable(of: string) {
  return render(
    <MemoryRouter>
      <PropsTable of={of} />
    </MemoryRouter>,
  );
}

function rowOf(prop: string) {
  const cell = screen
    .getAllByRole('cell')
    .find((element) => element.querySelector('code')?.textContent === prop);
  if (cell === undefined) {
    throw new Error(`No row for ${prop}`);
  }
  return cell.closest('tr') as HTMLElement;
}

describe('PropsTable', () => {
  it('marks required props', () => {
    renderTable('IconButton');
    expect(within(rowOf('label')).getByText('required')).toBeInTheDocument();
    expect(within(rowOf('size')).queryByText('required')).not.toBeInTheDocument();
  });

  it('shows the @default tag from the published declarations', () => {
    renderTable('Table');
    expect(within(rowOf('tableSize')).getByText("'sm'")).toBeInTheDocument();
  });

  it('names the native element whose attributes are accepted', () => {
    renderTable('Button');
    expect(screen.getByText('<button>')).toBeInTheDocument();
  });

  it('notes props inherited from an omitted base type', () => {
    renderTable('EditButton');
    expect(screen.getByText(/Inherits props from/)).toHaveTextContent('IconButtonProps');
  });

  it('marks deprecated props and says what replaces them', () => {
    renderTable('Button');
    const row = rowOf('tone');
    expect(within(row).getByText('deprecated')).toBeInTheDocument();
    expect(within(row).getByText(/Pick a `purpose` instead/)).toBeInTheDocument();
    expect(within(rowOf('purpose')).queryByText('deprecated')).not.toBeInTheDocument();
  });
});
