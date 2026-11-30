import { useState } from 'react';
import { ColorInput, Input, SegmentedControl, Switch } from '@ksojecki/purpose-ui/forms';
import { Paragraph } from '@ksojecki/purpose-ui/typography';
import {
  STATUS_ROLES,
  type GeneratedTheme,
  type SeedRole,
  type StatusRole,
  type ThemeConfig,
} from '@ksojecki/purpose-ui/theme-generator';

export interface ControlProps {
  config: ThemeConfig;
  update: (next: Partial<ThemeConfig>) => void;
}

const SEEDS: { role: SeedRole; label: string; hint?: string }[] = [
  { role: 'primary', label: 'Primary' },
  { role: 'secondary', label: 'Secondary' },
  { role: 'accent', label: 'Accent' },
  { role: 'neutral', label: 'Neutral', hint: 'Also tints the page and surface colours.' },
];

const STATUS_LABELS: Record<StatusRole, string> = {
  info: 'Info',
  success: 'Success',
  warning: 'Warning',
  error: 'Error',
};

const NAME = /^[a-z][a-z0-9-]*$/;

function nameError(name: string) {
  if (!NAME.test(name)) {
    return 'Use lowercase letters, digits and hyphens, starting with a letter.';
  }
  return name.endsWith('-dark') ? 'Leave out "-dark"; the dark theme gets it added.' : undefined;
}

/** Keeps invalid text local and passes only valid names on. Remount it (`key`) to reset the text. */
export function NameField({ config, update }: ControlProps) {
  const [draft, setDraft] = useState(config.name);
  return (
    <Input
      error={nameError(draft)}
      hint={`Themes ${config.name} and ${config.name}-dark.`}
      label="Theme name"
      onChange={(event) => {
        setDraft(event.target.value);
        if (!nameError(event.target.value)) {
          update({ name: event.target.value });
        }
      }}
      value={draft}
    />
  );
}

export function SeedColours({ config, update }: ControlProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 font-semibold">Colours</legend>
      {SEEDS.map(({ role, label, hint }) => (
        <ColorInput
          hint={hint}
          key={role}
          label={label}
          onChange={(value) => update({ colors: { ...config.colors, [role]: value } })}
          value={config.colors[role]}
        />
      ))}
    </fieldset>
  );
}

export function StatusColours({ config, update, theme }: ControlProps & { theme: GeneratedTheme }) {
  function toggle(role: StatusRole, on: boolean) {
    const colors = { ...config.colors };
    if (on) {
      colors[role] = theme.light[`color-${role}`];
    } else {
      delete colors[role];
    }
    update({ colors });
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 font-semibold">Status colours</legend>
      <Paragraph className="text-sm" tone="muted">
        Without a colour, a status keeps the generic hue.
      </Paragraph>
      {STATUS_ROLES.map((role) => (
        <div className="flex flex-col gap-2" key={role}>
          <Switch
            checked={config.colors[role] !== undefined}
            label={`Set ${STATUS_LABELS[role].toLowerCase()} colour`}
            onChange={(event) => toggle(role, event.target.checked)}
          />
          {config.colors[role] !== undefined && (
            <ColorInput
              label={STATUS_LABELS[role]}
              onChange={(next) => update({ colors: { ...config.colors, [role]: next } })}
              value={config.colors[role]}
            />
          )}
        </div>
      ))}
    </fieldset>
  );
}

function Segmented({
  label,
  ...props
}: {
  label: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  value: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span aria-hidden="true" className="font-semibold">
        {label}
      </span>
      <SegmentedControl fullWidth label={label} {...props} />
    </div>
  );
}

const RADIUS_OPTIONS = [
  { value: 'sharp', label: 'Sharp' },
  { value: 'soft', label: 'Soft' },
  { value: 'round', label: 'Round' },
] as const;

export function ShapeControls({ config, update }: ControlProps) {
  const radius = config.shape?.radius ?? 'soft';
  const radiusValue = typeof radius === 'string' ? radius : 'custom';
  return (
    <>
      <Segmented
        label="Contrast target"
        onChange={(value) => update({ contrast: value === 'AAA' ? 'AAA' : 'AA' })}
        options={[
          { value: 'AA', label: 'AA (4.5:1)' },
          { value: 'AAA', label: 'AAA (7:1)' },
        ]}
        value={config.contrast ?? 'AA'}
      />
      <Segmented
        label="Corners"
        onChange={(value) => {
          const preset = RADIUS_OPTIONS.find((option) => option.value === value);
          if (preset) {
            update({ shape: { ...config.shape, radius: preset.value } });
          }
        }}
        options={[
          ...RADIUS_OPTIONS,
          ...(radiusValue === 'custom' ? [{ value: 'custom', label: 'Custom' }] : []),
        ]}
        value={radiusValue}
      />
      <Segmented
        label="Border width"
        onChange={(value) => update({ shape: { ...config.shape, border: value === '2' ? 2 : 1 } })}
        options={[
          { value: '1', label: '1 px' },
          { value: '2', label: '2 px' },
        ]}
        value={String(config.shape?.border ?? 1)}
      />
    </>
  );
}
