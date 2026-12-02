import { Button } from '@ksojecki/purpose-ui/actions';
import { ColorInput, ColorWheel, Input, Range, Select } from '@ksojecki/purpose-ui/forms';
import { Disclosure } from '@ksojecki/purpose-ui/layout';
import {
  HARMONY_SCHEMES,
  SEED_ROLES,
  STATUS_ROLES,
  type HarmonyScheme,
  type ThemeConfigInput,
} from '@ksojecki/purpose-ui/theme-generator';
import {
  baseLightness,
  isPinned,
  resetRole,
  resetToHarmony,
  ROLE_LABELS,
  roleValue,
  setRoleColor,
  wheelHandles,
  withBaseLightness,
  type ColorRole,
  type Seeds,
} from './colourRoles';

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

function roleHint(config: ThemeConfigInput, role: ColorRole) {
  if (isPinned(config, role)) {
    return 'Pinned';
  }
  if (role === 'primary' && config.harmony) {
    return 'Base of the harmony';
  }
  return (STATUS_ROLES as readonly string[]).includes(role) ? 'Generated' : 'From harmony';
}

/** One colour field per role, with a reset for a pinned one. */
function RoleRows({ config, onChange, seeds, roles }: TabProps & { roles: readonly ColorRole[] }) {
  return (
    <div className="flex flex-col divide-y divide-(--paper-border)">
      {roles.map((role) => (
        <div className="flex flex-wrap items-end gap-3 py-2" key={role}>
          <ColorInput
            className="min-w-0 flex-1"
            hint={roleHint(config, role)}
            label={ROLE_LABELS[role]}
            onChange={(value) => onChange(setRoleColor(config, role, value))}
            value={roleValue(config, seeds, role)}
          />
          {isPinned(config, role) && (
            <Button
              aria-label={`Reset ${ROLE_LABELS[role]}`}
              className="mb-6"
              onClick={() => onChange(resetRole(config, role))}
              size="sm"
              type="button"
            >
              Reset
            </Button>
          )}
        </div>
      ))}
    </div>
  );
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

/** The wheel, harmony, base lightness, seed list and status colours. */
export function ColoursTab({
  config,
  nameError,
  onChange,
  seeds,
}: TabProps & { nameError: string | undefined }) {
  const harmony = config.harmony;
  const anyPinned = SEED_ROLES.some((role) => isPinned(config, role));

  return (
    <div className="flex flex-col gap-6">
      <Input
        error={nameError}
        hint="The dark theme is called <name>-dark."
        label="Theme name"
        onChange={(event) => onChange({ ...config, name: event.target.value })}
        value={config.name}
      />
      {harmony && (
        <Select
          label="Harmony"
          onChange={(event) =>
            onChange({
              ...config,
              harmony: {
                ...harmony,
                scheme: event.target.value as HarmonyScheme,
              },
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
      )}
      <ColorWheel
        className="items-center"
        handles={wheelHandles(config, seeds)}
        hint="Drag primary to turn the harmony. Dragging secondary or accent pins it."
        label="Colour wheel"
        onChange={(id, value) => onChange(setRoleColor(config, id as ColorRole, value))}
        size="lg"
      />
      {harmony && <LightnessField config={config} onChange={onChange} />}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold">Seed colours</h3>
          <Button
            disabled={!harmony || !anyPinned}
            onClick={() => onChange(resetToHarmony(config))}
            size="sm"
            type="button"
            variant="outline"
          >
            Reset to harmony
          </Button>
        </div>
        <RoleRows config={config} onChange={onChange} roles={SEED_ROLES} seeds={seeds} />
      </div>
      <Disclosure summary="Status colours">
        <RoleRows config={config} onChange={onChange} roles={STATUS_ROLES} seeds={seeds} />
      </Disclosure>
    </div>
  );
}
