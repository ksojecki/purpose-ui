import {
  ColorWheel,
  Input,
  Range,
  Select,
  type ColorWheelHandle,
} from '@ksojecki/purpose-ui/forms';
import { Disclosure } from '@ksojecki/purpose-ui/layout';
import {
  HARMONY_SCHEMES,
  STATUS_ROLES,
  type HarmonyScheme,
  type ThemeConfigInput,
} from '@ksojecki/purpose-ui/theme-generator';
import {
  baseLightness,
  pinRole,
  setRoleColor,
  turnHarmony,
  wheelHandles,
  withBaseLightness,
  type ColorRole,
  type Seeds,
} from './colourRoles';
import { RoleRows, SeedColours, useUnlinkNotice } from './SeedColours';

const SCHEME_LABELS: Record<HarmonyScheme, string> = {
  monochromatic: 'Monochromatic',
  analogous: 'Analogous',
  complementary: 'Complementary',
  'split-complementary': 'Split complementary',
  triadic: 'Triadic',
  tetradic: 'Tetradic',
};

interface TabProps {
  config: ThemeConfigInput;
  onChange: (config: ThemeConfigInput) => void;
  seeds: Seeds;
}

/** The harmony base's OKLCH lightness as a percentage slider. */
function LightnessField({ config, onChange }: Omit<TabProps, 'seeds'>) {
  const lightness = Math.round(baseLightness(config) * 100);
  return (
    <div className="flex flex-col gap-1">
      <div aria-hidden="true" className="flex justify-between text-sm">
        <span>Lightness</span>
        <span>{lightness}%</span>
      </div>
      <Range
        label="Base lightness"
        max={95}
        min={5}
        onChange={(value) => onChange(withBaseLightness(config, value / 100))}
        value={lightness}
      />
    </div>
  );
}

function HarmonySelect({ config, onChange }: Omit<TabProps, 'seeds'>) {
  const harmony = config.harmony;
  if (!harmony) {
    return null;
  }
  return (
    <Select
      label="Harmony"
      onChange={(event) =>
        onChange({
          ...config,
          harmony: { ...harmony, scheme: event.target.value as HarmonyScheme },
        })
      }
      value={harmony.scheme}
    >
      {HARMONY_SCHEMES.map((scheme) => (
        <option key={scheme} value={scheme}>
          {SCHEME_LABELS[scheme]}
        </option>
      ))}
    </Select>
  );
}

/** The wheel change for a handle: main moves the base, linked turns the harmony, free pins. */
function wheelChange(
  config: ThemeConfigInput,
  seeds: Seeds,
  handle: ColorWheelHandle,
  value: string,
) {
  const role = handle.id as ColorRole;
  if (handle.kind === 'linked') {
    return turnHarmony(config, seeds, role, value);
  }
  if (handle.kind === 'free') {
    return pinRole(config, role, value);
  }
  return setRoleColor(config, role, value);
}

/** The wheel, harmony, base lightness, seed list and status colours. */
export function ColoursTab({
  config,
  nameError,
  onChange,
  seeds,
}: TabProps & { nameError: string | undefined }) {
  const unlink = useUnlinkNotice(config, onChange);
  const handles = wheelHandles(config, seeds);
  const moveHandle = (id: string, value: string) => {
    const handle = handles.find((item) => item.id === id);
    if (handle) {
      unlink.change(wheelChange(config, seeds, handle, value));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Input
        error={nameError}
        hint="The dark theme is called <name>-dark."
        label="Theme name"
        onChange={(event) => unlink.change({ ...config, name: event.target.value })}
        value={config.name}
      />
      <HarmonySelect config={config} onChange={unlink.change} />
      <ColorWheel
        className="items-center"
        handles={handles}
        hint="Drag any linked handle to turn the whole harmony. Unlink a seed below to move it on its own."
        label="Colour wheel"
        onChange={moveHandle}
        size="fluid"
      />
      {config.harmony && <LightnessField config={config} onChange={unlink.change} />}
      <SeedColours config={config} seeds={seeds} unlink={unlink} />
      <Disclosure summary="Status colours">
        <RoleRows
          config={config}
          onChange={unlink.change}
          onType={(_, next) => unlink.change(next)}
          roles={STATUS_ROLES}
          seeds={seeds}
        />
      </Disclosure>
    </div>
  );
}
