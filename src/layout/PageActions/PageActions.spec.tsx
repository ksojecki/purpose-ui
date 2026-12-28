import { act, fireEvent, screen } from '@testing-library/react';
import { render } from '../../internal/renderWithIcons';
import { afterEach, beforeEach, vi } from 'vitest';
import { Button } from '../../actions/Button';
import { PageActions } from './PageActions';

type ObserverCallback = () => void;

const observers: ObserverCallback[] = [];

class FakeResizeObserver {
  constructor(callback: ObserverCallback) {
    observers.push(callback);
  }
  observe() {}
  disconnect() {}
}

/** Gives every action `actionWidth` pixels and the row `rowWidth`, then fires the resize callbacks. */
function resizeRow(rowWidth: number, actionWidth = 100) {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(actionWidth);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(rowWidth);
  act(() => {
    for (const callback of observers) {
      callback();
    }
  });
}

function renderActions() {
  return render(
    <PageActions>
      <Button purpose="save">Save</Button>
      <Button purpose="utility">Print</Button>
      <Button purpose="utility">Export</Button>
      <Button purpose="delete">Delete</Button>
    </PageActions>,
  );
}

beforeEach(() => {
  observers.length = 0;
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('PageActions', () => {
  it('shows every action and no More button at a wide width', () => {
    renderActions();
    resizeRow(1280);

    for (const name of ['Save', 'Print', 'Export', 'Delete']) {
      expect(screen.getByRole('button', { name })).not.toBeNull();
    }
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull();
  });

  it('keeps the primary action and moves the rest into the More menu at a narrow width', () => {
    renderActions();
    resizeRow(200);

    expect(screen.getByRole('button', { name: 'Save' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'More' })).not.toBeNull();
    const saveItem = screen.getByRole('button', { name: 'Save' }).parentElement;
    expect(saveItem?.getAttribute('data-primary')).toBe('true');
    const printButton = screen.getByText('Print', { selector: 'button' });
    expect(printButton.closest('[popover]')).not.toBeNull();
  });

  it('moves every action after the first one that does not fit, so the order holds', () => {
    renderActions();
    resizeRow(340);

    expect(screen.getByRole('button', { name: 'Print' }).closest('[popover]')).toBeNull();
    expect(screen.getByText('Export', { selector: 'button' }).closest('[popover]')).not.toBeNull();
    expect(screen.getByText('Delete', { selector: 'button' }).closest('[popover]')).not.toBeNull();
  });

  it('keeps an action that fits exactly beside the More button', () => {
    renderActions();
    // More (100) + gap, Save and Print (100 each) with two gaps: 100 + 100 + 100 + 2 * 8 = 316.
    resizeRow(316);

    expect(screen.getByRole('button', { name: 'Print' }).closest('[popover]')).toBeNull();
    expect(screen.getByText('Export', { selector: 'button' }).closest('[popover]')).not.toBeNull();
  });

  it('keeps the handler of an action that moved into the menu', () => {
    const onPrint = vi.fn<() => void>();
    render(
      <PageActions>
        <Button purpose="save">Save</Button>
        <Button onClick={onPrint} purpose="utility">
          Print
        </Button>
      </PageActions>,
    );
    resizeRow(120);

    fireEvent.click(screen.getByText('Print', { selector: 'button' }));

    expect(onPrint).toHaveBeenCalledTimes(1);
  });

  it('keeps the action marked primary visible', () => {
    render(
      <PageActions>
        <Button purpose="utility">Print</Button>
        <PageActions.Item primary>
          <Button purpose="save">Save</Button>
        </PageActions.Item>
      </PageActions>,
    );
    resizeRow(120);

    expect(screen.getByRole('button', { name: 'Save' }).closest('[popover]')).toBeNull();
    expect(screen.getByText('Print', { selector: 'button' }).closest('[popover]')).not.toBeNull();
  });

  it('names the More button with moreLabel', () => {
    render(
      <PageActions moreLabel="Więcej">
        <Button purpose="save">Zapisz</Button>
        <Button purpose="utility">Drukuj</Button>
      </PageActions>,
    );
    resizeRow(120);

    expect(screen.getByRole('button', { name: 'Więcej' })).not.toBeNull();
  });

  it('is left out of the printed page', () => {
    const { container } = renderActions();

    expect(container.querySelector('[data-print="hide"]')).not.toBeNull();
  });
});

describe('PageActions development warning', () => {
  it('warns when two actions are solid primary buttons', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <PageActions>
        <Button purpose="save">Save</Button>
        <Button purpose="save">Save and close</Button>
      </PageActions>,
    );

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toContain('more than one action is a solid primary button');
  });

  it('stays quiet with one primary action', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderActions();

    expect(warn).not.toHaveBeenCalled();
  });
});
