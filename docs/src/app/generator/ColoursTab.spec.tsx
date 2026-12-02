import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { useEffect, useState } from 'react';
import { ColoursTab } from './ColoursTab';
import { generated, STARTER_CONFIG } from './generatorConfig';

const seen: { config: ThemeConfigInput } = { config: STARTER_CONFIG };

function Harness() {
  const [config, setConfig] = useState<ThemeConfigInput>(STARTER_CONFIG);
  useEffect(() => {
    seen.config = config;
  }, [config]);
  return (
    <ColoursTab
      config={config}
      nameError={undefined}
      onChange={setConfig}
      seeds={generated(config).seeds}
    />
  );
}

const toggle = (role: string) => screen.getByRole('button', { name: `Link ${role} to harmony` });
const handle = (role: string) => screen.getByRole('slider', { name: role });
const field = (role: string) => screen.getByRole('textbox', { name: role });

describe('ColoursTab linking', () => {
  beforeEach(() => {
    seen.config = STARTER_CONFIG;
  });

  it('turns the whole harmony from a linked handle without pinning it', () => {
    render(<Harness />);
    fireEvent.keyDown(handle('Accent'), { key: 'ArrowRight', shiftKey: true });
    expect(seen.config.harmony?.base).not.toBe(STARTER_CONFIG.harmony?.base);
    expect(seen.config.colors?.accent).toBeUndefined();
    expect(handle('Accent')).toHaveAttribute('data-kind', 'linked');
  });

  it('unlinks a seed with its toggle, keeps its colour and leaves it when primary moves', () => {
    render(<Harness />);
    const accent = (field('Accent') as HTMLInputElement).value;
    expect(toggle('Accent')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(toggle('Accent'));
    expect(toggle('Accent')).toHaveAttribute('aria-pressed', 'false');
    expect(handle('Accent')).toHaveAttribute('data-kind', 'free');
    expect(screen.getByText('Unlinked')).toBeInTheDocument();
    fireEvent.keyDown(handle('Primary'), { key: 'ArrowRight', shiftKey: true });
    expect((field('Accent') as HTMLInputElement).value).toBe(accent);
    expect(screen.queryByText(/no longer linked/)).not.toBeInTheDocument();
  });

  it('links a seed again with its toggle', () => {
    render(<Harness />);
    const secondary = (field('Secondary') as HTMLInputElement).value;
    fireEvent.click(toggle('Secondary'));
    fireEvent.keyDown(handle('Secondary'), { key: 'ArrowRight', shiftKey: true });
    expect((field('Secondary') as HTMLInputElement).value).not.toBe(secondary);
    fireEvent.click(toggle('Secondary'));
    expect((field('Secondary') as HTMLInputElement).value).toBe(secondary);
    expect(handle('Secondary')).toHaveAttribute('data-kind', 'linked');
  });

  it('unlinks a seed when a colour is typed, and Undo links it again', () => {
    render(<Harness />);
    fireEvent.change(field('Accent'), { target: { value: '#aa3366' } });
    expect(seen.config.colors?.accent).toBe('#aa3366');
    expect(toggle('Accent')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Accent is no longer linked to the harmony.',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(seen.config.colors?.accent).toBeUndefined();
    expect(toggle('Accent')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText(/no longer linked/)).not.toBeInTheDocument();
  });

  it('closes the notice on its own after a few seconds', () => {
    vi.useFakeTimers();
    try {
      render(<Harness />);
      fireEvent.change(field('Neutral'), { target: { value: '#333333' } });
      expect(screen.getByText(/Neutral is no longer linked/)).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(6000);
      });
      expect(screen.queryByText(/no longer linked/)).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
