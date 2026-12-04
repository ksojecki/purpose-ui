import { fireEvent, render, screen } from '@testing-library/react';
import { harmonySeeds, type ThemeConfigInput } from '../theme-generator/config';
import { ThemeSettings, type ThemeSettingsLabels } from './ThemeSettings';

const labels: ThemeSettingsLabels = {
  base: 'Kolor bazowy',
  basePicker: 'Wybierz kolor bazowy',
  scheme: 'Harmonia',
  schemes: {
    monochromatic: 'Jednobarwna',
    analogous: 'Analogiczna',
    complementary: 'Dopełniająca',
    'split-complementary': 'Rozszczepiona',
    triadic: 'Triada',
    tetradic: 'Tetrada',
  },
  radius: 'Zaokrąglenie',
  radii: { sharp: 'Ostre', soft: 'Miękkie', round: 'Okrągłe' },
  contrast: 'Kontrast',
  contrastTargets: { AA: 'AA', AAA: 'AAA' },
  swatches: 'Kolory motywu',
  roles: { primary: 'Główny', secondary: 'Drugi', accent: 'Akcent', neutral: 'Neutralny' },
};

const value: ThemeConfigInput = {
  version: 1,
  name: 'mine',
  harmony: { base: '#2f6b7a', scheme: 'analogous' },
  colors: { accent: '#a65f33' },
};

function setup(initial = value) {
  const onChange = vi.fn<(value: ThemeConfigInput) => void>();
  render(<ThemeSettings labels={labels} onChange={onChange} value={initial} />);
  return onChange;
}

describe('ThemeSettings', () => {
  it('shows the tint slider only with a tint label and sets the tint', () => {
    const onChange = setup();
    expect(screen.queryByRole('slider')).toBeNull();

    render(
      <ThemeSettings
        labels={{ ...labels, tint: 'Odcień tła' }}
        onChange={onChange}
        value={value}
      />,
    );
    const slider = screen.getByRole('slider', { name: 'Odcień tła' });
    expect(slider).toHaveValue('25');
    fireEvent.change(slider, { target: { value: '60' } });
    expect(onChange).toHaveBeenLastCalledWith({ ...value, tint: 60 });
  });

  it('shows the navbar style only with a navbar label and sets it', () => {
    const onChange = setup();
    expect(screen.queryByRole('group', { name: 'Pasek' })).toBeNull();

    render(
      <ThemeSettings
        labels={{
          ...labels,
          navbar: 'Pasek',
          navbars: { plain: 'Zwykły', light: 'Jasny', strong: 'Ciemny' },
        }}
        onChange={onChange}
        value={value}
      />,
    );
    expect(screen.getByRole('button', { name: 'Zwykły' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Ciemny' }));
    expect(onChange).toHaveBeenLastCalledWith({ ...value, navbar: 'strong' });
  });

  it('keeps pinned seeds when the base colour changes', () => {
    const onChange = setup();
    expect(screen.getByLabelText('Wybierz kolor bazowy')).toHaveAttribute('type', 'color');
    fireEvent.change(screen.getByLabelText('Kolor bazowy'), { target: { value: '#884422' } });
    expect(onChange).toHaveBeenLastCalledWith({
      ...value,
      harmony: { base: '#884422', scheme: 'analogous' },
    });
  });

  it('changes the harmony scheme', () => {
    const onChange = setup();
    fireEvent.change(screen.getByLabelText('Harmonia'), { target: { value: 'complementary' } });
    expect(onChange).toHaveBeenLastCalledWith({
      ...value,
      harmony: { base: '#2f6b7a', scheme: 'complementary' },
    });
  });

  it('changes radius and contrast', () => {
    const onChange = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Okrągłe' }));
    expect(onChange).toHaveBeenLastCalledWith({ ...value, shape: { radius: 'round' } });
    fireEvent.click(screen.getByRole('button', { name: 'AAA' }));
    expect(onChange).toHaveBeenLastCalledWith({ ...value, contrast: 'AAA' });
  });

  it('lists the derived swatches by role name', () => {
    setup();
    const list = screen.getByRole('list', { name: 'Kolory motywu' });
    expect(list).toHaveAttribute('role', 'list');
    expect([...list.querySelectorAll('li')].map((item) => item.textContent)).toEqual([
      'Główny',
      'Drugi',
      'Akcent',
      'Neutralny',
    ]);
    const derived = harmonySeeds('#2f6b7a', 'analogous');
    const swatch = list.querySelectorAll<HTMLElement>('[aria-hidden="true"]')[1];
    expect(swatch.style.backgroundColor).toBe(hexToRgb(derived.secondary));
  });

  it('takes every label from props and names each control', () => {
    setup();
    expect(document.body.textContent).not.toMatch(/Base|Scheme|Radius|Primary/);
    expect(screen.getByRole('combobox', { name: 'Harmonia' })).toHaveValue('analogous');
    expect(screen.getByRole('group', { name: 'Zaokrąglenie' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Miękkie' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'AA' })).toHaveAttribute('aria-pressed', 'true');
  });
});

function hexToRgb(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}
