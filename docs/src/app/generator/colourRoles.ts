import type { ColorWheelHandle, ColorWheelHandleKind } from '@ksojecki/purpose-ui/forms';
import {
  SEED_ROLES,
  type STATUS_ROLES,
  type ThemeConfigInput,
} from '@ksojecki/purpose-ui/theme-generator';
import { converter, displayable, formatHex, toGamut } from 'culori';

export type ColorRole = (typeof SEED_ROLES)[number] | (typeof STATUS_ROLES)[number];
export type Seeds = Partial<Record<ColorRole, string>> | undefined;

export const ROLE_LABELS: Record<ColorRole, string> = {
  primary: 'Primary',
  secondary: 'Secondary',
  accent: 'Accent',
  neutral: 'Neutral',
  info: 'Info',
  success: 'Success',
  warning: 'Warning',
  error: 'Error',
};

/** Seeds drawn on the wheel; neutral sits near the centre and status colours keep their own hues. */
export const WHEEL_ROLES = ['primary', 'secondary', 'accent'] as const;

const FALLBACK = '#808080';
const toOklch = converter('oklch');
const inRgb = toGamut('rgb', 'oklch');

export const isPinned = (config: ThemeConfigInput, role: ColorRole) =>
  config.colors?.[role] !== undefined;

/** The colour a role shows: the harmony base for primary, else the pinned or generated seed. */
export function roleValue(config: ThemeConfigInput, seeds: Seeds, role: ColorRole) {
  if (role === 'primary' && config.harmony && !isPinned(config, 'primary')) {
    return config.harmony.base;
  }
  return config.colors?.[role] ?? seeds?.[role] ?? FALLBACK;
}

function handleKind(config: ThemeConfigInput, role: ColorRole): ColorWheelHandleKind {
  if (!config.harmony || isPinned(config, role)) {
    return 'free';
  }
  return role === 'primary' ? 'main' : 'linked';
}

/** Primary leads the harmony; secondary and accent follow it until they are pinned. */
export function wheelHandles(config: ThemeConfigInput, seeds: Seeds): ColorWheelHandle[] {
  return WHEEL_ROLES.map((role) => ({
    id: role,
    label: ROLE_LABELS[role],
    value: roleValue(config, seeds, role),
    kind: handleKind(config, role),
  }));
}

export function pinRole(
  config: ThemeConfigInput,
  role: ColorRole,
  value: string,
): ThemeConfigInput {
  return { ...config, colors: { ...config.colors, [role]: value } };
}

export function resetRole(config: ThemeConfigInput, role: ColorRole): ThemeConfigInput {
  const rest = Object.fromEntries(
    Object.entries(config.colors ?? {}).filter(([key]) => key !== role),
  );
  return { ...config, colors: rest };
}

/** Unpins every seed, keeping pinned status colours. */
export function resetToHarmony(config: ThemeConfigInput): ThemeConfigInput {
  const rest = Object.fromEntries(
    Object.entries(config.colors ?? {}).filter(
      ([role]) => !(SEED_ROLES as readonly string[]).includes(role),
    ),
  );
  return { ...config, colors: rest };
}

/** Primary moves the harmony base (and unpins primary); any other role is pinned. */
export function setRoleColor(
  config: ThemeConfigInput,
  role: ColorRole,
  value: string,
): ThemeConfigInput {
  if (role === 'primary' && config.harmony) {
    return {
      ...resetRole(config, 'primary'),
      harmony: { ...config.harmony, base: value },
    };
  }
  return pinRole(config, role, value);
}

/** OKLCH lightness of the harmony base, 0–1. */
export function baseLightness(config: ThemeConfigInput) {
  return toOklch(config.harmony?.base ?? FALLBACK)?.l ?? 0.5;
}

/** The config with the harmony base at a new OKLCH lightness, brought into sRGB. */
export function withBaseLightness(config: ThemeConfigInput, lightness: number): ThemeConfigInput {
  const harmony = config.harmony;
  const base = harmony && toOklch(harmony.base);
  if (!harmony || !base) {
    return config;
  }
  return {
    ...config,
    harmony: { ...harmony, base: formatHex(inRgb({ ...base, l: lightness })) },
  };
}

/** Highest OKLCH chroma sRGB can show at a lightness and hue, to within 0.001. */
export function maxChroma(lightness: number, hue: number) {
  let low = 0;
  let high = 0.4;
  while (high - low > 0.001) {
    const middle = (low + high) / 2;
    if (displayable({ mode: 'oklch', l: lightness, c: middle, h: hue })) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return low;
}

/** The harmony base's chroma as a share (0–1) of the most sRGB holds at its hue and lightness. */
export function baseVividness(config: ThemeConfigInput) {
  const base = toOklch(config.harmony?.base ?? FALLBACK);
  if (!base) {
    return 0;
  }
  const limit = maxChroma(base.l, base.h ?? 0);
  return limit === 0 ? 0 : Math.min(1, base.c / limit);
}

/** The config with the harmony base at a share (0–1) of the most chroma sRGB holds, same hue and lightness. */
export function withBaseVividness(config: ThemeConfigInput, share: number): ThemeConfigInput {
  const harmony = config.harmony;
  const base = harmony && toOklch(harmony.base);
  if (!harmony || !base) {
    return config;
  }
  // A grey base has no hue of its own; 0 keeps raising chroma predictable.
  const hue = base.h ?? 0;
  const chroma = maxChroma(base.l, hue) * share;
  return {
    ...config,
    harmony: {
      ...harmony,
      base: formatHex(inRgb({ mode: 'oklch', l: base.l, c: chroma, h: hue })),
    },
  };
}

/** Below this chroma a seed's hue is noise, so a drag adds chroma instead of scaling it. */
const GREY_CHROMA = 0.005;

type Oklch = NonNullable<ReturnType<typeof toOklch>>;

/** The base after a seed moves from `before` to `after`: same turn, chroma scaled by the same ratio. */
function turnedBase(base: Oklch, before: Oklch, after: Oklch) {
  const turn = (after.h ?? 0) - (before.h ?? 0);
  let chroma = base.c + (after.c - before.c);
  if (before.c >= GREY_CHROMA) {
    chroma = base.c * (after.c / before.c);
  }
  const hue = (base.h ?? before.h ?? 0) + turn;
  return formatHex(inRgb({ mode: 'oklch', l: base.l, c: Math.max(chroma, 0), h: hue }));
}

/**
 * The config after a linked seed's handle is dragged to `value`: the base turns by the seed's hue
 * change and its chroma scales by the seed's chroma change, at the base's lightness. Nothing is
 * pinned. Without a harmony the seed is pinned.
 */
export function turnHarmony(
  config: ThemeConfigInput,
  seeds: Seeds,
  role: ColorRole,
  value: string,
): ThemeConfigInput {
  const harmony = config.harmony;
  const base = harmony && toOklch(harmony.base);
  const before = toOklch(roleValue(config, seeds, role));
  const after = toOklch(value);
  if (!harmony || !base || !before || !after) {
    return pinRole(config, role, value);
  }
  return { ...config, harmony: { ...harmony, base: turnedBase(base, before, after) } };
}
