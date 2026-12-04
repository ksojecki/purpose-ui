import { ColorInput } from '../../forms/ColorInput';
import { Range } from '../../forms/Range';
import { SegmentedControl } from '../../forms/SegmentedControl';
import { Select } from '../../forms/Select';
import { joinClassNames } from '../classNames';
import {
  HARMONY_SCHEMES,
  NAVBAR_STYLES,
  RADIUS_PRESETS,
  SEED_ROLES,
  DEFAULT_TINT,
  ThemeConfigError,
  defaultThemeConfig,
  isOneOf,
  parseThemeConfig,
  type ContrastTarget,
  type HarmonyScheme,
  type NavbarStyle,
  type RadiusPreset,
  type SeedRole,
  type ThemeConfigInput,
} from '../theme-generator/config';

export interface ThemeSettingsLabels {
  /** Base colour field. */
  base: string;
  /** Swatch that opens the colour picker for the base colour. */
  basePicker: string;
  /** Harmony scheme field. */
  scheme: string;
  schemes: Record<HarmonyScheme, string>;
  /** Corner radius group. */
  radius: string;
  radii: Record<RadiusPreset, string>;
  /** Contrast target group. */
  contrast: string;
  contrastTargets: Record<ContrastTarget, string>;
  /** Surface tint slider. The slider is shown only when this label is set. */
  tint?: string;
  /** Navbar style group (plain, light or strong). The group is shown only when this label is set. */
  navbar?: string;
  /** Names of the navbar styles. Needed with `navbar`. */
  navbars?: Record<NavbarStyle, string>;
  /** Accessible name of the swatch list. */
  swatches: string;
  roles: Record<SeedRole, string>;
}

export interface ThemeSettingsProps {
  /** The config as written; seeds present in `colors` stay pinned. */
  value: ThemeConfigInput;
  /** Called with the edited config; seeds that were not pinned are left out. */
  onChange: (value: ThemeConfigInput) => void;
  /** Every visible and accessible label, so the app owns its wording. */
  labels: ThemeSettingsLabels;
  className?: string;
}

const DEFAULT_SCHEME: HarmonyScheme = 'analogous';
const CONTRAST_TARGETS: readonly ContrastTarget[] = ['AA', 'AAA'];

function seedsOf(value: ThemeConfigInput) {
  try {
    return parseThemeConfig(value).colors;
  } catch (error) {
    if (error instanceof ThemeConfigError) {
      return undefined;
    }
    throw error;
  }
}

function formState(value: ThemeConfigInput) {
  const radius = value.shape?.radius ?? 'soft';
  return {
    base: value.harmony?.base ?? value.colors?.primary ?? defaultThemeConfig.colors.primary,
    scheme: value.harmony?.scheme ?? DEFAULT_SCHEME,
    // Custom radii in rem match no preset.
    radius: typeof radius === 'string' ? radius : '',
  };
}

function TintField({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (tint: number) => void;
  value: number;
}) {
  return (
    <div className="flex flex-col gap-1 sm:col-span-2">
      <div aria-hidden="true" className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="tabular-nums">{value}</span>
      </div>
      <Range label={label} max={100} min={0} onChange={onChange} value={value} />
    </div>
  );
}

interface SwatchListProps {
  label: string;
  names: ThemeSettingsLabels['roles'];
  seeds: ReturnType<typeof seedsOf>;
}

function SwatchList({ label, names, seeds }: SwatchListProps) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-4 sm:col-span-2" role="list">
      {SEED_ROLES.map((role) => (
        <li className="flex items-center gap-2" key={role}>
          <span
            aria-hidden="true"
            className="size-8 shrink-0 rounded-field border border-(--control-border)"
            style={{ backgroundColor: seeds?.[role] }}
          />
          <span className="text-sm">{names[role]}</span>
        </li>
      ))}
    </ul>
  );
}

interface NavbarFieldProps {
  label: string;
  names: Record<NavbarStyle, string>;
  onChange: (navbar: NavbarStyle) => void;
  value: NavbarStyle;
}

function NavbarField({ label, names, onChange, value }: NavbarFieldProps) {
  return (
    <SegmentedControl
      label={label}
      onChange={(next) => {
        if (isOneOf(NAVBAR_STYLES, next)) {
          onChange(next);
        }
      }}
      options={NAVBAR_STYLES.map((option) => ({ value: option, label: names[option] }))}
      value={value}
    />
  );
}

/**
 * A settings form for a stored theme: base colour, colour-harmony scheme, corner radius, contrast
 * target and, when their labels are set, surface tint and navbar style, with swatches of the derived seeds. Pair it
 * with `useStoredTheme`.
 *
 * @example
 * ```tsx
 * const theme = useStoredTheme({ storageKey: 'app-theme' });
 * <ThemeSettings labels={labels} onChange={theme.setConfig} value={theme.config ?? starter} />
 * ```
 *
 * @intent theme settings, custom theme editor, palette editing
 */
export function ThemeSettings({ value, onChange, labels, className }: ThemeSettingsProps) {
  const { base, scheme, radius } = formState(value);
  const seeds = seedsOf(value);
  const setHarmony = (harmony: { base: string; scheme: HarmonyScheme }) =>
    onChange({ ...value, harmony });

  return (
    <div className={joinClassNames('grid gap-4 sm:grid-cols-2', className)}>
      <ColorInput
        label={labels.base}
        pickerLabel={labels.basePicker}
        onChange={(next) => setHarmony({ base: next, scheme })}
        value={base}
      />
      <Select
        label={labels.scheme}
        onChange={(event) => {
          const next = event.target.value;
          if (isOneOf(HARMONY_SCHEMES, next)) {
            setHarmony({ base, scheme: next });
          }
        }}
        value={scheme}
      >
        {HARMONY_SCHEMES.map((option) => (
          <option key={option} value={option}>
            {labels.schemes[option]}
          </option>
        ))}
      </Select>
      <SegmentedControl
        label={labels.radius}
        onChange={(next) => {
          if (isOneOf(RADIUS_PRESETS, next)) {
            onChange({ ...value, shape: { ...value.shape, radius: next } });
          }
        }}
        options={RADIUS_PRESETS.map((option) => ({ value: option, label: labels.radii[option] }))}
        value={radius}
      />
      <SegmentedControl
        label={labels.contrast}
        onChange={(next) => {
          if (isOneOf(CONTRAST_TARGETS, next)) {
            onChange({ ...value, contrast: next });
          }
        }}
        options={CONTRAST_TARGETS.map((option) => ({
          value: option,
          label: labels.contrastTargets[option],
        }))}
        value={value.contrast ?? 'AA'}
      />
      {labels.tint === undefined ? null : (
        <TintField
          label={labels.tint}
          onChange={(tint) => onChange({ ...value, tint })}
          value={value.tint ?? DEFAULT_TINT}
        />
      )}
      {labels.navbar === undefined || labels.navbars === undefined ? null : (
        <NavbarField
          label={labels.navbar}
          names={labels.navbars}
          onChange={(navbar) => onChange({ ...value, navbar })}
          value={value.navbar ?? 'plain'}
        />
      )}
      <SwatchList label={labels.swatches} names={labels.roles} seeds={seeds} />
    </div>
  );
}
