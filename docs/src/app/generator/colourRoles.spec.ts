import { generated, exportedConfig, STARTER_CONFIG } from './generatorConfig';
import {
  baseLightness,
  resetRole,
  resetToHarmony,
  setRoleColor,
  wheelHandles,
  withBaseLightness,
} from './colourRoles';

const seedsOf = (config: typeof STARTER_CONFIG) => generated(config).seeds;

describe('colour roles', () => {
  it('draws primary as the main handle and the harmony seeds as linked', () => {
    const handles = wheelHandles(STARTER_CONFIG, seedsOf(STARTER_CONFIG));
    expect(handles.map((handle) => [handle.id, handle.kind])).toEqual([
      ['primary', 'main'],
      ['secondary', 'linked'],
      ['accent', 'linked'],
    ]);
    expect(handles[0]?.value).toBe(STARTER_CONFIG.harmony?.base);
  });

  it('moves the harmony base when primary is dragged, without pinning', () => {
    const next = setRoleColor(STARTER_CONFIG, 'primary', '#7a2f4b');
    expect(next.harmony?.base).toBe('#7a2f4b');
    expect(exportedConfig(next)).not.toHaveProperty('colors');
    expect(wheelHandles(next, seedsOf(next))[1]?.value).not.toBe(
      wheelHandles(STARTER_CONFIG, seedsOf(STARTER_CONFIG))[1]?.value,
    );
  });

  it('pins a dragged accent and resets it', () => {
    const pinned = setRoleColor(STARTER_CONFIG, 'accent', '#a65f33');
    expect(wheelHandles(pinned, seedsOf(pinned))[2]).toMatchObject({
      kind: 'free',
      value: '#a65f33',
    });
    expect(exportedConfig(pinned)).toEqual({
      ...STARTER_CONFIG,
      colors: { accent: '#a65f33' },
    });
    expect(exportedConfig(resetRole(pinned, 'accent'))).not.toHaveProperty('colors');
  });

  it('resets seeds to the harmony and keeps status colours', () => {
    const pinned = setRoleColor(
      setRoleColor(STARTER_CONFIG, 'accent', '#a65f33'),
      'error',
      '#cc0000',
    );
    expect(resetToHarmony(pinned).colors).toEqual({
      error: '#cc0000',
    });
  });

  it('changes the base lightness and keeps the hue', () => {
    const lighter = withBaseLightness(STARTER_CONFIG, 0.7);
    expect(baseLightness(lighter)).toBeCloseTo(0.7, 2);
    expect(lighter.harmony?.base).toMatch(/^#[0-9a-f]{6}$/);
  });
});
