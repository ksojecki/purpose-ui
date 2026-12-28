import { fireEvent, screen } from '@testing-library/react';
import { render } from '../../renderWithIcons';
import { CodeBlock } from './CodeBlock';

describe('CodeBlock', () => {
  it('labels shell commands and leaves other languages unlabelled', () => {
    const { rerender } = render(<CodeBlock language="sh" source="pnpm install" />);
    expect(screen.getByText('Terminal')).toBeInTheDocument();

    rerender(<CodeBlock language="tsx" source="const a = 1;" />);
    expect(screen.queryByText('Terminal')).toBeNull();
  });

  it('shows plain source when it has no highlighted markup', () => {
    render(<CodeBlock source="pnpm install" />);
    expect(screen.getByText('pnpm install').tagName).toBe('CODE');
  });

  it('copies the source and confirms it', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    render(<CodeBlock html="<pre>x</pre>" source="pnpm install" />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));

    expect(writeText).toHaveBeenCalledWith('pnpm install');
    expect(await screen.findByText('Code copied')).toBeInTheDocument();
  });

  it('keeps the live region mounted so the confirmation is announced', () => {
    render(<CodeBlock source="pnpm install" />);
    const region = document.querySelector('output');

    expect(region).not.toBeNull();
    expect(region).toBeEmptyDOMElement();
  });

  it('hides the copy button when printing', () => {
    render(<CodeBlock source="pnpm install" />);
    expect(
      screen.getByRole('button', { name: 'Copy code' }).closest('[data-print="hide"]'),
    ).not.toBeNull();
  });
});
