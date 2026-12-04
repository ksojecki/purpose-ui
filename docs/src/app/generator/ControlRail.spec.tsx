import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { converter } from 'culori';
import { useEffect, useState } from 'react';
import { ControlRail } from './ControlRail';
import { configJson, generated, STARTER_CONFIG } from './generatorConfig';

const seen: { config: ThemeConfigInput } = { config: STARTER_CONFIG };
const toOklch = converter('oklch');

function Harness({ initial = STARTER_CONFIG }: { initial?: ThemeConfigInput }) {
  const [config, setConfig] = useState<ThemeConfigInput>(initial);
  useEffect(() => {
    seen.config = config;
  }, [config]);
  return <ControlRail config={config} onChange={setConfig} seeds={generated(config).seeds} />;
}

const toggle = (role: string) => screen.getByRole('button', { name: `Link ${role} to harmony` });
const handle = (role: string) => screen.getByRole('slider', { name: role });
const swatch = (role: string) =>
  screen.getByRole('button', { name: new RegExp(`^${role} colour`) });
// jsdom has no popover API, so the field stays hidden from the accessibility tree after the click.
const field = (role: string) => {
  fireEvent.click(swatch(role));
  return screen.getByRole('textbox', { hidden: true, name: role });
};

describe('ControlRail', () => {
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
    const accent = swatch('Accent').textContent;
    expect(toggle('Accent')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(toggle('Accent'));
    expect(toggle('Accent')).toHaveAttribute('aria-pressed', 'false');
    expect(handle('Accent')).toHaveAttribute('data-kind', 'free');
    fireEvent.keyDown(handle('Primary'), { key: 'ArrowRight', shiftKey: true });
    expect(swatch('Accent').textContent).toBe(accent);
  });

  it('links a seed again with its toggle', () => {
    render(<Harness />);
    const secondary = swatch('Secondary').textContent;
    fireEvent.click(toggle('Secondary'));
    fireEvent.keyDown(handle('Secondary'), { key: 'ArrowRight', shiftKey: true });
    expect(swatch('Secondary').textContent).not.toBe(secondary);
    fireEvent.click(toggle('Secondary'));
    expect(swatch('Secondary').textContent).toBe(secondary);
    expect(handle('Secondary')).toHaveAttribute('data-kind', 'linked');
  });

  it('pins a seed when a colour is typed into its swatch field', () => {
    render(<Harness />);
    fireEvent.change(field('Accent'), { target: { value: '#aa3366' } });
    expect(seen.config.colors?.accent).toBe('#aa3366');
    expect(toggle('Accent')).toHaveAttribute('aria-pressed', 'false');
  });

  it('picks a harmony from pressed diagram buttons', () => {
    render(<Harness />);
    const triadic = screen.getByRole('button', { name: 'Triadic' });
    fireEvent.click(triadic);
    expect(seen.config.harmony?.scheme).toBe('triadic');
    expect(triadic).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Analogous' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('raises the base chroma with Vividness at the same hue and lightness', () => {
    render(<Harness />);
    const before = toOklch(STARTER_CONFIG.harmony!.base)!;
    fireEvent.change(screen.getByRole('slider', { name: 'Vividness' }), {
      target: { value: '95' },
    });
    const after = toOklch(seen.config.harmony!.base)!;
    expect(after.c).toBeGreaterThan(before.c);
    expect(Math.abs(after.l - before.l)).toBeLessThan(0.02);
    expect(Math.abs((after.h ?? 0) - (before.h ?? 0))).toBeLessThan(2);
  });

  it('keeps stepping Vividness when hex rounding maps a step back to the same base', () => {
    render(<Harness />);
    const slider = screen.getByRole('slider', { name: 'Vividness' });
    for (let value = Number((slider as HTMLInputElement).value) + 1; value <= 100; value += 1) {
      fireEvent.change(slider, { target: { value: String(value) } });
      expect((slider as HTMLInputElement).value).toBe(String(value));
    }
  });

  it('sets the tint', () => {
    render(<Harness />);
    fireEvent.change(screen.getByRole('slider', { name: 'Tint' }), { target: { value: '70' } });
    expect(seen.config.tint).toBe(70);
  });

  it('sets the corner preset from its icon buttons', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Round corners' }));
    expect(seen.config.shape?.radius).toBe('round');
    expect(screen.getByRole('button', { name: 'Round corners' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('selects Tactile and preserves the other config options', () => {
    render(<Harness />);
    const style = within(screen.getByRole('group', { name: 'Theme style' }));
    expect(style.getByRole('button', { name: 'Default', pressed: true })).toBeEnabled();
    fireEvent.click(style.getByRole('button', { name: 'Tactile' }));
    expect(style.getByRole('button', { name: 'Tactile', pressed: true })).toBeEnabled();
    expect(seen.config).toEqual({ ...STARTER_CONFIG, style: 'tactile' });
  });

  it('switches the navbar between plain, light and strong', () => {
    render(<Harness />);
    const navbar = within(screen.getByRole('group', { name: 'Navbar style' }));
    expect(navbar.getByRole('button', { name: 'Plain' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(navbar.getByRole('button', { name: 'Light' }));
    expect(seen.config.navbar).toBe('light');
    fireEvent.click(navbar.getByRole('button', { name: 'Strong' }));
    expect(seen.config.navbar).toBe('strong');
    fireEvent.click(navbar.getByRole('button', { name: 'Plain' }));
    expect(seen.config.navbar).toBe('plain');
  });

  it('disables the navbar colour while the navbar is plain', () => {
    render(<Harness />);
    const colour = within(screen.getByRole('group', { name: 'Navbar colour' }));
    for (const name of ['Neutral', 'Primary', 'Secondary']) {
      expect(colour.getByRole('button', { name })).toBeDisabled();
    }
  });

  it('colours the navbar from neutral, primary or secondary', () => {
    render(<Harness />);
    const style = within(screen.getByRole('group', { name: 'Navbar style' }));
    fireEvent.click(style.getByRole('button', { name: 'Strong' }));
    const colour = within(screen.getByRole('group', { name: 'Navbar colour' }));
    fireEvent.click(colour.getByRole('button', { name: 'Primary' }));
    expect(seen.config.navbarColor).toBe('primary');
    fireEvent.click(colour.getByRole('button', { name: 'Secondary' }));
    expect(seen.config.navbarColor).toBe('secondary');
    const secondaryNavbar = generated(seen.config).theme?.light['navbar-bg'];
    fireEvent.click(colour.getByRole('button', { name: 'Neutral' }));
    expect(seen.config.navbarColor).toBe('neutral');
    expect(generated(seen.config).theme?.light['navbar-bg']).not.toBe(secondaryNavbar);
  });

  it('colours headings from neutral, primary or secondary', () => {
    render(<Harness />);
    const colour = within(screen.getByRole('group', { name: 'Heading colour' }));
    fireEvent.click(colour.getByRole('button', { name: 'Primary' }));
    expect(seen.config.headingColor).toBe('primary');
    expect(generated(seen.config).theme?.light['heading-ink']).toBe('var(--color-primary-ink)');
    fireEvent.click(colour.getByRole('button', { name: 'Neutral' }));
    expect(generated(seen.config).theme?.light['heading-ink']).toBeUndefined();
  });

  it('keeps loaded overrides and says so while the harmony changes', () => {
    const loaded = { ...STARTER_CONFIG, overrides: { dark: { 'color-primary': '#88ccdd' } } };
    render(<Harness initial={loaded} />);
    expect(screen.getByText(/Has overrides/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tetradic' }));
    expect(seen.config.harmony?.scheme).toBe('tetradic');
    expect(JSON.parse(configJson(seen.config)).overrides).toEqual(loaded.overrides);
    expect(generated(seen.config).theme?.dark['color-primary']).toBe('#88ccdd');
  });
});
