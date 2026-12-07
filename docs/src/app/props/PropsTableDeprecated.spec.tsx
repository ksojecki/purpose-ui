import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { PropsTable } from './PropsTable';
import type { ComponentPropsDoc } from './propsData';

// No published component has a deprecated prop right now, so this reads a fixture.
const FIXTURE: ComponentPropsDoc = {
  excludedAttributes: [],
  file: 'src/actions/Example.tsx',
  omitted: [],
  props: [
    {
      deprecated: 'Pick a `purpose` instead.',
      description: 'Old colour.',
      name: 'tone',
      required: false,
      type: 'string',
    },
    { description: 'What the action does.', name: 'purpose', required: false, type: 'string' },
  ],
  subpath: 'actions',
};

vi.mock('./propsData', () => ({ componentDoc: () => FIXTURE }));

function rowOf(prop: string) {
  const cell = screen
    .getAllByRole('cell')
    .find((element) => element.querySelector('code')?.textContent === prop);
  if (cell === undefined) {
    throw new Error(`No row for ${prop}`);
  }
  return cell.closest('tr') as HTMLElement;
}

describe('PropsTable deprecated props', () => {
  it('marks deprecated props and says what replaces them', () => {
    render(
      <MemoryRouter>
        <PropsTable of="Example" />
      </MemoryRouter>,
    );

    const row = rowOf('tone');
    expect(within(row).getByText('deprecated')).toBeInTheDocument();
    expect(within(row).getByText(/Pick a `purpose` instead/)).toBeInTheDocument();
    expect(within(rowOf('purpose')).queryByText('deprecated')).not.toBeInTheDocument();
  });
});
