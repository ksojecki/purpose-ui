import { Range } from '@ksojecki/purpose-ui/forms';
import { useState } from 'react';
import { DEFAULT_TINT, type ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { baseLightness, baseVividness, withBaseLightness, withBaseVividness } from './colourRoles';

interface SliderProps {
  config: ThemeConfigInput;
  onChange: (config: ThemeConfigInput) => void;
}

function LabelledRange({
  label,
  shown,
  ...range
}: {
  label: string;
  shown: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  value: number;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div aria-hidden="true" className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="tabular-nums">{shown}</span>
      </div>
      <Range label={label} {...range} />
    </div>
  );
}

/**
 * A slider over a property of the harmony base. The base is stored as hex, which can round a step
 * back to the value it came from, so the slider keeps showing the value it asked for while the base
 * is the colour that request produced; arrow keys then keep moving instead of stalling.
 */
function BaseRange({
  apply,
  config,
  derived,
  label,
  max,
  min,
  onChange,
}: SliderProps & {
  apply: (config: ThemeConfigInput, share: number) => ThemeConfigInput;
  derived: number;
  label: string;
  max: number;
  min: number;
}) {
  const [requested, setRequested] = useState<{ value: number; base?: string }>();
  const base = config.harmony?.base;
  const value = requested && requested.base === base ? requested.value : derived;
  return (
    <LabelledRange
      label={label}
      max={max}
      min={min}
      onChange={(next) => {
        const updated = apply(config, next / 100);
        setRequested({ value: next, base: updated.harmony?.base });
        onChange(updated);
      }}
      shown={`${value}%`}
      value={value}
    />
  );
}

/** Lightness and chroma of the harmony base, and how much the surfaces take of the neutral hue. */
export function BaseSliders({ config, onChange }: SliderProps) {
  const tint = config.tint ?? DEFAULT_TINT;
  return (
    <div className="flex flex-col gap-3">
      {config.harmony && (
        <>
          <BaseRange
            apply={withBaseLightness}
            config={config}
            derived={Math.round(baseLightness(config) * 100)}
            label="Lightness"
            max={95}
            min={5}
            onChange={onChange}
          />
          <BaseRange
            apply={withBaseVividness}
            config={config}
            derived={Math.round(baseVividness(config) * 100)}
            label="Vividness"
            max={100}
            min={0}
            onChange={onChange}
          />
        </>
      )}
      <LabelledRange
        label="Tint"
        max={100}
        min={0}
        onChange={(value) => onChange({ ...config, tint: value })}
        shown={`${tint}%`}
        value={tint}
      />
    </div>
  );
}
