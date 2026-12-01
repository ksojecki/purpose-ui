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

export function formatOverrides(overrides: Overrides | undefined) {
  return Object.entries(overrides ?? {})
    .map(([token, value]) => `${token}: ${value}`)
    .join('\n');
}

/** `token: value` lines as overrides, or the number of the first line without a colon. */
export function parseOverrideLines(text: string): { overrides: Overrides } | { badLine: number } {
  const overrides: Overrides = {};
  const lines = text.split('\n');
  for (const [index, line] of lines.entries()) {
    if (line.trim() === '') {
      continue;
    }
    const colon = line.indexOf(':');
    if (colon < 1) {
      return { badLine: index + 1 };
    }
    overrides[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return { overrides };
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
  const parsed = parseOverrideLines(text);

  return (
    <Textarea
      error={'badLine' in parsed ? `Line ${parsed.badLine}: expected token: value.` : undefined}
      hint="One token per line, such as color-primary: #1f5f6b. Names have no leading --."
      label={scheme === 'light' ? 'Light overrides' : 'Dark overrides'}
      onChange={(event) => {
        const next = parseOverrideLines(event.target.value);
        if ('overrides' in next) {
          const updated = withOverrides(config, scheme, next.overrides);
          setDraft({ text: event.target.value, emitted: updated.overrides?.[scheme] });
          onChange(updated);
        } else {
          setDraft({ text: event.target.value, emitted: stored });
        }
      }}
      rows={3}
      spellCheck={false}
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
  const setRadius = (key: keyof RadiusValues, value: string) => {
    const rem = Number(value);
    if (value !== '' && Number.isFinite(rem)) {
      onChange({ ...config, shape: { ...config.shape, radius: { ...radii, [key]: rem } } });
    }
  };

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
          <Input
            key={key}
            label={label}
            max={4}
            min={0}
            onChange={(event) => setRadius(key, event.target.value)}
            step={0.125}
            type="number"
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
