import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { Menu, MenuButton, MenuItem } from '../navigation/Menu';
import { Button } from './Button';
import { useCopy } from './useCopy';
import { useDownload } from './useDownload';
import { useGoBack, type UseGoBackOptions } from './useGoBack';
import { usePrint } from './usePrint';
import { useShare, type ShareResult } from './useShare';

function setNavigatorMember(name: 'clipboard' | 'share', value: unknown) {
  Object.defineProperty(navigator, name, { configurable: true, value });
}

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

afterEach(() => {
  setNavigatorMember('share', undefined);
  setNavigatorMember('clipboard', undefined);
  vi.restoreAllMocks();
});

function ShareMenu({ onShareResult }: { onShareResult: (result: ShareResult) => void }) {
  const share = useShare({ onShareResult });
  return (
    <>
      <Menu>
        <MenuItem>
          <MenuButton
            onClick={() => void share.run({ title: 'Pancakes', url: 'https://example.com/1' })}
          >
            Share recipe
          </MenuButton>
        </MenuItem>
      </Menu>
      {share.liveRegion}
    </>
  );
}

describe('useShare', () => {
  it('copies from a menu item and announces it when there is no share sheet', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
    const onShareResult = vi.fn<(result: ShareResult) => void>();
    setNavigatorMember('clipboard', { writeText });
    render(<ShareMenu onShareResult={onShareResult} />);

    fireEvent.click(screen.getByRole('button', { name: 'Share recipe' }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Link copied'));
    expect(writeText).toHaveBeenCalledWith('https://example.com/1');
    expect(onShareResult).toHaveBeenCalledWith('copied');
  });

  it('announces nothing and reports nothing when the reader cancels the share sheet', async () => {
    const share = vi.fn<() => Promise<void>>(() =>
      Promise.reject(new DOMException('Cancelled', 'AbortError')),
    );
    const onShareResult = vi.fn<(result: ShareResult) => void>();
    setNavigatorMember('share', share);
    render(<ShareMenu onShareResult={onShareResult} />);

    fireEvent.click(screen.getByRole('button', { name: 'Share recipe' }));

    await waitFor(() => expect(share).toHaveBeenCalled());
    expect(screen.getByRole('status')).toHaveTextContent('');
    expect(onShareResult).not.toHaveBeenCalled();
  });
});

function CopyControl() {
  const copy = useCopy({ copiedLabel: 'Code copied' });
  return (
    <>
      <Button onClick={() => void copy.run('npm i')} purpose="utility">
        {copy.result === 'copied' ? 'Done' : 'Copy code'}
      </Button>
      {copy.liveRegion}
    </>
  );
}

describe('useCopy', () => {
  it('writes the value, reports the result and announces it', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
    setNavigatorMember('clipboard', { writeText });
    render(<CopyControl />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Code copied'));
    expect(writeText).toHaveBeenCalledWith('npm i');
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument();
  });
});

function DownloadControl({ getFile }: { getFile: () => Promise<Blob> }) {
  const download = useDownload();
  return (
    <>
      <Button
        isLoading={download.isPending}
        onClick={() => void download.run({ filename: 'rows.csv', getFile })}
        purpose="utility"
      >
        CSV
      </Button>
      {download.liveRegion}
    </>
  );
}

describe('useDownload', () => {
  it('stays pending while the file is built, then saves it and announces it', async () => {
    const file = deferred<Blob>();
    const saved: string[] = [];
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: () => 'blob:mock' });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: () => undefined });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click(
      this: HTMLAnchorElement,
    ) {
      saved.push(this.download);
    });
    render(<DownloadControl getFile={() => file.promise} />);

    fireEvent.click(screen.getByRole('button', { name: 'CSV' }));
    expect(screen.getByRole('button', { name: 'CSV' })).toBeDisabled();

    await act(async () => {
      file.resolve(new Blob(['a,b']));
      await Promise.resolve();
    });

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Download complete'));
    expect(saved).toEqual(['rows.csv']);
    expect(screen.getByRole('button', { name: 'CSV' })).toBeEnabled();
  });
});

function PrintControl({ onBeforePrint }: { onBeforePrint: () => Promise<void> }) {
  const print = usePrint({ onBeforePrint });
  return (
    <Button isLoading={print.isPending} onClick={() => void print.run()} purpose="utility">
      Print
    </Button>
  );
}

describe('usePrint', () => {
  it('stays pending until onBeforePrint resolves, then prints', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const prepared = deferred<undefined>();
    render(<PrintControl onBeforePrint={() => prepared.promise} />);

    fireEvent.click(screen.getByRole('button', { name: 'Print' }));
    expect(screen.getByRole('button', { name: 'Print' })).toBeDisabled();
    expect(print).not.toHaveBeenCalled();

    await act(async () => {
      prepared.resolve(undefined);
      await Promise.resolve();
    });

    expect(print).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Print' })).toBeEnabled();
  });
});

function BackControl(props: UseGoBackOptions) {
  const goBack = useGoBack(props);
  return (
    <Button icon onClick={goBack} purpose="back">
      Back
    </Button>
  );
}

describe('useGoBack', () => {
  it('calls onNoHistory on the first history entry', () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    const onNoHistory = vi.fn<() => void>();
    render(<BackControl onNoHistory={onNoHistory} />);

    fireEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(onNoHistory).toHaveBeenCalledTimes(1);
    expect(back).not.toHaveBeenCalled();
  });

  it('calls onBack instead of going back', () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    const onBack = vi.fn<() => void>();
    render(<BackControl onBack={onBack} />);

    fireEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(onBack).toHaveBeenCalledTimes(1);
    expect(back).not.toHaveBeenCalled();
  });
});
