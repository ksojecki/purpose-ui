import { Input, SegmentedControl, Textarea } from '@ksojecki/purpose-ui/forms';
import { Section } from '@ksojecki/purpose-ui/layout';
import {
  RADIUS_PRESET_VALUES,
  type RadiusValues,
  type Scheme,
  type ThemeConfigInput,
} from '@ksojecki/purpose-ui/theme-generator';
import { useState } from 'react';

type Overrides = Record<string, string>;

const RADIUS_FIELDS: { key: keyof RadiusValues; label: string }[] = [
  { key: 'selector', label: 'Selector radius (rem)' },
  { key: 'field', label: 'Field radius (rem)' },
  { key: 'box', label: 'Box radius (rem)' },
];

function radiusValues(config: ThemeConfigInput): RadiusValues {
  const radius = config.shape?.radius ?? 'soft';
  return typeof radius === 'string' ? RADIUS_PRESET_VALUES[radius] : radius;
}

// A multiline CSS value means the same on one line, so every override stays one editable line.
export function formatOverrides(overrides: Overrides | undefined) {
  return Object.entries(overrides ?? {})
    .map(([token, value]) => `${token}: ${value.replace(/\s+/g, ' ')}`)
    .join('\n');
}

/** `token: value` lines as overrides. A line without a colon is a token with no value, which the parser reports. */
export function parseOverrideLines(text: string): Overrides {
  const entries = text
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => {
      const colon = line.indexOf(':');
      return colon === -1
        ? [line.trim(), '']
        : [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    });
  return Object.fromEntries(entries);
}

function withOverrides(
  config: ThemeConfigInput,
  scheme: Scheme,
  values: Overrides,
): ThemeConfigInput {
  const rest = { ...config.overrides };
  if (Object.keys(values).length > 0) {
    rest[scheme] = values;
  } else {
    delete rest[scheme];
  }
  const { overrides: _old, ...withoutOverrides } = config;
  return Object.keys(rest).length > 0 ? { ...config, overrides: rest } : withoutOverrides;
}

function OverridesField({
  config,
  onChange,
  scheme,
}: {
  config: ThemeConfigInput;
  onChange: (config: ThemeConfigInput) => void;
  scheme: Scheme;
}) {
  const stored = config.overrides?.[scheme];
  // The text as typed, kept while it still matches the config (a loaded file replaces it).
  const [draft, setDraft] = useState({ text: formatOverrides(stored), emitted: stored });
  const text = draft.emitted === stored ? draft.text : formatOverrides(stored);

  return (
    <Textarea
      hint="One token per line, such as color-primary: #1f5f6b. Names have no leading --."
      label={scheme === 'light' ? 'Light overrides' : 'Dark overrides'}
      onChange={(event) => {
        const updated = withOverrides(config, scheme, parseOverrideLines(event.target.value));
        setDraft({ text: event.target.value, emitted: updated.overrides?.[scheme] });
        onChange(updated);
      }}
      rows={3}
      spellCheck={false}
      value={text}
    />
  );
}

function RadiusField({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (rem: number) => void;
  value: number;
}) {
  // The text as typed, so a cleared field stays empty until a new size is entered.
  const [draft, setDraft] = useState({ text: String(value), emitted: value });
  const text = draft.emitted === value ? draft.text : String(value);

  return (
    <Input
      label={label}
      max={4}
      min={0}
      onChange={(event) => {
        // Out-of-range sizes go into the config so the parser reports them and export is disabled.
        const rem = Number(event.target.value);
        const valid = event.target.value.trim() !== '' && Number.isFinite(rem);
        setDraft({ text: event.target.value, emitted: valid ? rem : value });
        if (valid) {
          onChange(rem);
        }
      }}
      step={0.125}
      type="number"
      value={text}
    />
  );
}

/** Border width, corner radii in rem and verbatim token overrides. */
export function ShapeControls({
  config,
  onChange,
}: {
  config: ThemeConfigInput;
  onChange: (config: ThemeConfigInput) => void;
}) {
  const radii = radiusValues(config);
  const setRadius = (key: keyof RadiusValues, rem: number) =>
    onChange({ ...config, shape: { ...config.shape, radius: { ...radii, [key]: rem } } });

  return (
    <Section
      appearance="plain"
      description="Corners start from the preset above; editing one sets all three."
      title="Shape and overrides"
    >
      <SegmentedControl
        label="Border width"
        onChange={(next) =>
          onChange({ ...config, shape: { ...config.shape, border: next === '2' ? 2 : 1 } })
        }
        options={[
          { value: '1', label: '1 px' },
          { value: '2', label: '2 px' },
        ]}
        value={String(config.shape?.border ?? 1)}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {RADIUS_FIELDS.map(({ key, label }) => (
          <RadiusField
            key={key}
            label={label}
            onChange={(rem) => setRadius(key, rem)}
            value={radii[key]}
          />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <OverridesField config={config} onChange={onChange} scheme="light" />
        <OverridesField config={config} onChange={onChange} scheme="dark" />
      </div>
    </Section>
  );
}
