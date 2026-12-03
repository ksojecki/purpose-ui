import { Range } from '@ksojecki/purpose-ui/forms';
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

/** Lightness and chroma of the harmony base, and how much the surfaces take of the neutral hue. */
export function BaseSliders({ config, onChange }: SliderProps) {
  const lightness = Math.round(baseLightness(config) * 100);
  const vividness = Math.round(baseVividness(config) * 100);
  const tint = config.tint ?? DEFAULT_TINT;
  return (
    <div className="flex flex-col gap-3">
      {config.harmony && (
        <>
          <LabelledRange
            label="Lightness"
            max={95}
            min={5}
            onChange={(value) => onChange(withBaseLightness(config, value / 100))}
            shown={`${lightness}%`}
            value={lightness}
          />
          <LabelledRange
            label="Vividness"
            max={100}
            min={0}
            onChange={(value) => onChange(withBaseVividness(config, value / 100))}
            shown={`${vividness}%`}
            value={vividness}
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
