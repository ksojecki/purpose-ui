import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { BackButton } from './BackButton';
import { CloseButton } from './CloseButton';
import { PrintButton } from './PrintButton';
import { RefreshButton } from './RefreshButton';
import { RetryButton } from './RetryButton';
import { ToggleButton } from './ToggleButton';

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

async function click(element: HTMLElement) {
  await act(async () => {
    fireEvent.click(element);
    await Promise.resolve();
  });
}

describe('PrintButton', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('prints once when activated', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    render(<PrintButton />);

    await click(screen.getByRole('button', { name: 'Print' }));

    expect(print).toHaveBeenCalledTimes(1);
  });

  it('prints after onBeforePrint resolves and shows loading until then', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const preparation = deferred<void>();
    render(<PrintButton onBeforePrint={() => preparation.promise} />);
    const button = screen.getByRole('button', { name: 'Print' });

    await click(button);

    expect(print).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');

    await act(async () => {
      preparation.resolve();
      await Promise.resolve();
    });

    expect(print).toHaveBeenCalledTimes(1);
    expect(button).toBeEnabled();
  });

  it('keeps its name as the tooltip when icon-only', () => {
    render(<PrintButton iconOnly label="Print recipe" />);

    const button = screen.getByRole('button', { name: 'Print recipe' });
    expect(button).toHaveAttribute('title', 'Print recipe');
    expect(button).toHaveTextContent('');
  });

  it('uses the utility look', () => {
    render(<PrintButton />);

    const classes = screen.getByRole('button', { name: 'Print' }).classList;
    expect(classes).toContain('btn-neutral');
    expect(classes).toContain('btn-soft');
  });
});

describe('intent action icons', () => {
  it('hides the icon from assistive technology and keeps the name', () => {
    render(<RetryButton />);

    const button = screen.getByRole('button', { name: 'Retry' });
    expect(button.querySelector('svg')?.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});

describe('RefreshButton and RetryButton', () => {
  it('names a loading retry button, disables it and shows a spinner', () => {
    render(<RetryButton isLoading onClick={vi.fn<() => void>()} />);

    const button = screen.getByRole('button', { name: 'Retry' });
    expect(button).toBeDisabled();
    expect(button.querySelector('.loading')).not.toBeNull();
  });

  it('calls onClick from the keyboard-activated click', () => {
    const onClick = vi.fn<() => void>();
    render(<RefreshButton onClick={onClick} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('paints retry neutral and not error', () => {
    render(<RetryButton />);

    const classes = screen.getByRole('button', { name: 'Retry' }).classList;
    expect(classes).toContain('btn-neutral');
    expect(classes).not.toContain('btn-error');
  });

  it('accepts a translated label', () => {
    render(<RefreshButton label="Odśwież" />);

    expect(screen.getByRole('button', { name: 'Odśwież' })).toBeInTheDocument();
  });
});

describe('CloseButton', () => {
  it('is named Close by default and renders a ghost icon button', () => {
    const onClick = vi.fn<() => void>();
    render(<CloseButton onClick={onClick} />);

    const button = screen.getByRole('button', { name: 'Close' });
    expect(button.classList).toContain('btn-ghost');
    expect(button.querySelector('svg')).not.toBeNull();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('ToggleButton', () => {
  it('reports the next state and keeps one name', () => {
    const onPressedChange = vi.fn<(pressed: boolean) => void>();
    const { rerender } = render(
      <ToggleButton
        icon={<span data-testid="off" />}
        label="Ignore transaction"
        onPressedChange={onPressedChange}
        pressed={false}
        pressedIcon={<span data-testid="on" />}
      />,
    );
    const button = screen.getByRole('button', { name: 'Ignore transaction' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('off')).toBeInTheDocument();

    fireEvent.click(button);
    expect(onPressedChange).toHaveBeenCalledWith(true);

    rerender(
      <ToggleButton
        icon={<span data-testid="off" />}
        label="Ignore transaction"
        onPressedChange={onPressedChange}
        pressed
        pressedIcon={<span data-testid="on" />}
      />,
    );
    expect(screen.getByRole('button', { name: 'Ignore transaction' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByTestId('on')).toBeInTheDocument();
    fireEvent.click(button);
    expect(onPressedChange).toHaveBeenLastCalledWith(false);
  });
});

describe('BackButton', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, '');
  });

  it('calls onBack instead of going back in history', () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    const onBack = vi.fn<() => void>();
    render(<BackButton onBack={onBack} />);

    fireEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(onBack).toHaveBeenCalledTimes(1);
    expect(back).not.toHaveBeenCalled();
  });

  it('goes back when router history has an earlier entry', () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    window.history.replaceState({ idx: 2 }, '');
    render(<BackButton />);

    fireEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(back).toHaveBeenCalledTimes(1);
  });

  it('calls onNoHistory and leaves history alone on the first entry', () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    const onNoHistory = vi.fn<() => void>();
    window.history.replaceState({ idx: 0 }, '');
    render(<BackButton onNoHistory={onNoHistory} />);

    fireEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(onNoHistory).toHaveBeenCalledTimes(1);
    expect(back).not.toHaveBeenCalled();
  });

  it('prefers the Navigation API when the browser has one', () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    Object.defineProperty(window, 'navigation', { configurable: true, value: { canGoBack: true } });
    render(<BackButton />);

    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    Reflect.deleteProperty(window, 'navigation');

    expect(back).toHaveBeenCalledTimes(1);
  });
});

function Steps() {
  const [steps, setSteps] = useState(['Mix']);
  return (
    <>
      <ul data-testid="steps">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>
      <PrintButton onBeforePrint={() => setSteps(['Mix', 'Fry', 'Serve'])} />
    </>
  );
}

describe('PrintButton and rendered content', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('prints after the state set in onBeforePrint is in the DOM', async () => {
    const stepsSeenWhilePrinting: number[] = [];
    vi.spyOn(window, 'print').mockImplementation(() => {
      stepsSeenWhilePrinting.push(screen.getByTestId('steps').children.length);
    });
    render(<Steps />);

    await click(screen.getByRole('button', { name: 'Print' }));

    expect(stepsSeenWhilePrinting).toEqual([3]);
  });
});
