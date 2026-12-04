import { ColorWheel, SegmentedControl, type ColorWheelHandle } from '@ksojecki/purpose-ui/forms';
import type { ReactNode } from 'react';
import {
  SEED_ROLES,
  STATUS_ROLES,
  isOneOf,
  THEME_STYLES,
  type ThemeConfigInput,
} from '@ksojecki/purpose-ui/theme-generator';
import { BaseSliders } from './BaseSliders';
import {
  pinRole,
  setRoleColor,
  turnHarmony,
  wheelHandles,
  type ColorRole,
  type Seeds,
} from './colourRoles';
import { HarmonyPicker } from './HarmonyPicker';
import { SeedSwatches } from './SeedSwatches';
import { ShapeControls } from './ShapeControls';

interface RailProps {
  config: ThemeConfigInput;
  onChange: (config: ThemeConfigInput) => void;
  seeds: Seeds;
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

type LayoutColor = NonNullable<ThemeConfigInput['navbarColor']>;

const THEME_STYLE_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'tactile', label: 'Tactile' },
];

const LAYOUT_COLOR_OPTIONS = [
  { value: 'neutral', label: 'Neutral' },
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
];

function layoutColorOf(value: string): LayoutColor {
  if (value === 'primary' || value === 'secondary') {
    return value;
  }
  return 'neutral';
}

type NavbarStyle = NonNullable<ThemeConfigInput['navbar']>;

const NAVBAR_STYLE_OPTIONS = [
  { value: 'plain', label: 'Plain' },
  { value: 'light', label: 'Light' },
  { value: 'strong', label: 'Strong' },
];

function navbarStyleOf(value: string): NavbarStyle {
  if (value === 'light' || value === 'strong') {
    return value;
  }
  return 'plain';
}

function RailGroup({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="flex flex-col gap-2 border-t border-(--hairline) pt-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </section>
  );
}

/** Says which loaded values have no control of their own; they stay in the config and its exports. */
function KeptValuesNote({ config }: { config: ThemeConfigInput }) {
  const kept = [
    Object.keys(config.overrides ?? {}).length > 0 && 'overrides',
    typeof config.shape?.radius === 'object' && 'custom corners',
  ].filter((item): item is string => typeof item === 'string');
  if (kept.length === 0) {
    return null;
  }
  return <p className="text-sm">Has {kept.join(' and ')}, kept from the loaded config.</p>;
}

function ThemeStyleControl({ config, onChange }: Pick<RailProps, 'config' | 'onChange'>) {
  return (
    <SegmentedControl
      label="Theme style"
      onChange={(style) => {
        if (isOneOf(THEME_STYLES, style)) {
          onChange({ ...config, style });
        }
      }}
      options={THEME_STYLE_OPTIONS}
      size="sm"
      value={config.style ?? 'default'}
    />
  );
}

/** Every theme control in one column: wheel, harmony, sliders, seeds, status colours, shape and navbar. */
export function ControlRail({ config, onChange, seeds }: RailProps) {
  const handles = wheelHandles(config, seeds);
  const moveHandle = (id: string, value: string) => {
    const handle = handles.find((item) => item.id === id);
    if (handle) {
      onChange(wheelChange(config, seeds, handle, value));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <ThemeStyleControl config={config} onChange={onChange} />
      <ColorWheel
        className="items-center"
        handles={handles}
        label="Colour wheel"
        onChange={moveHandle}
        size="fluid"
      />
      <HarmonyPicker config={config} onChange={onChange} />
      <BaseSliders config={config} onChange={onChange} />
      <RailGroup title="Seeds">
        <SeedSwatches
          config={config}
          label="Seed colours"
          onChange={onChange}
          roles={SEED_ROLES}
          seeds={seeds}
        />
      </RailGroup>
      <RailGroup title="Status">
        <SeedSwatches
          config={config}
          label="Status colours"
          onChange={onChange}
          roles={STATUS_ROLES}
          seeds={seeds}
        />
      </RailGroup>
      <RailGroup title="Shape">
        <ShapeControls config={config} onChange={onChange} />
      </RailGroup>
      <RailGroup title="Navbar">
        <SegmentedControl
          label="Navbar style"
          onChange={(next) => onChange({ ...config, navbar: navbarStyleOf(next) })}
          options={NAVBAR_STYLE_OPTIONS}
          size="sm"
          value={config.navbar ?? 'plain'}
        />
        <SegmentedControl
          label="Navbar colour"
          onChange={(next) => onChange({ ...config, navbarColor: layoutColorOf(next) })}
          // A plain navbar takes the page colours, so there is no colour to pick.
          options={LAYOUT_COLOR_OPTIONS.map((option) => ({
            ...option,
            disabled: (config.navbar ?? 'plain') === 'plain',
          }))}
          size="sm"
          value={config.navbarColor ?? 'neutral'}
        />
      </RailGroup>
      <RailGroup title="Headings">
        <SegmentedControl
          label="Heading colour"
          onChange={(next) => onChange({ ...config, headingColor: layoutColorOf(next) })}
          options={LAYOUT_COLOR_OPTIONS}
          size="sm"
          value={config.headingColor ?? 'neutral'}
        />
      </RailGroup>
      <KeptValuesNote config={config} />
    </div>
  );
}
