import { render, screen } from '@testing-library/react';
import { Button } from '../actions/Button';
import { IconButton } from '../actions/IconButton';
import { SearchInput } from '../forms/SearchInput';
import type { IconComponent, IconSet } from '.';
import { tablerIcons } from '../tabler-icons';
import { IconProvider } from './IconProvider';

const OwnSearch: IconComponent = (props) => <svg {...props} data-testid="own-search" />;
const OtherSearch: IconComponent = (props) => <svg {...props} data-testid="other-search" />;

describe('IconProvider', () => {
  beforeEach(() => {
    // jsdom warns about <search>, and React reports the render error this file provokes.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('draws the icon of the given set, hidden and at text size', () => {
    render(
      <IconProvider icons={{ ...tablerIcons, search: OwnSearch }}>
        <SearchInput label="Find" onSearch={vi.fn<(text: string) => void>()} />
      </IconProvider>,
    );

    const icon = screen.getByTestId('own-search');

    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.getAttribute('width')).toBe('1em');
    expect(icon.getAttribute('height')).toBe('1em');
  });

  it('uses the set of the nearest provider', () => {
    render(
      <IconProvider icons={{ ...tablerIcons, search: OwnSearch }}>
        <IconProvider icons={{ ...tablerIcons, search: OtherSearch }}>
          <SearchInput label="Find" onSearch={vi.fn<(text: string) => void>()} />
        </IconProvider>
      </IconProvider>,
    );

    expect(screen.getByTestId('other-search')).toBeTruthy();
    expect(screen.queryByTestId('own-search')).toBeNull();
  });

  it('shows an icon passed as a prop unchanged', () => {
    render(
      <IconProvider icons={tablerIcons}>
        <IconButton icon={<svg data-testid="passed" />} label="Passed" />
      </IconProvider>,
    );

    expect(screen.getByTestId('passed').getAttribute('width')).toBeNull();
  });

  it('throws an error that says how to add a set', () => {
    expect(() =>
      render(<SearchInput label="Find" onSearch={vi.fn<(text: string) => void>()} />),
    ).toThrow(/PurposeUIProvider.*@ksojecki\/purpose-ui\/tabler-icons/);
  });

  it('is not needed by a component without a built-in icon', () => {
    render(<Button>Save</Button>);

    expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy();
  });

  it('requires every name in a set', () => {
    const { close, ...rest } = tablerIcons;
    // @ts-expect-error `close` is missing.
    const incomplete: IconSet = rest;

    expect(incomplete.close).toBeUndefined();
    expect(close).toBeTruthy();
  });

  it.each(Object.entries(tablerIcons))('has an svg for %s in tablerIcons', (_name, Shape) => {
    const { container } = render(<Shape />);

    expect(container.querySelector('svg')).toBeTruthy();
  });
});
