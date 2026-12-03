import { IconButton } from '@ksojecki/purpose-ui/actions';
import { SegmentedControl } from '@ksojecki/purpose-ui/forms';
import { TbSquare, TbSquareRounded, TbCircle } from '@ksojecki/purpose-ui/icons';
import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import type { ReactNode } from 'react';

const RADIUS_PRESETS: readonly {
  value: 'sharp' | 'soft' | 'round';
  label: string;
  icon: ReactNode;
}[] = [
  { value: 'sharp', label: 'Sharp corners', icon: <TbSquare aria-hidden="true" /> },
  { value: 'soft', label: 'Soft corners', icon: <TbSquareRounded aria-hidden="true" /> },
  { value: 'round', label: 'Round corners', icon: <TbCircle aria-hidden="true" /> },
];

/** Corner preset as three icon toggles and the border width. Custom radii from a loaded config stay as they are until a preset is picked. */
export function ShapeControls({
  config,
  onChange,
}: {
  config: ThemeConfigInput;
  onChange: (config: ThemeConfigInput) => void;
}) {
  const radius = config.shape?.radius ?? 'soft';
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <fieldset className="flex gap-1">
        <legend className="sr-only">Corners</legend>
        {RADIUS_PRESETS.map((preset) => (
          <IconButton
            aria-pressed={radius === preset.value}
            icon={preset.icon}
            key={preset.value}
            label={preset.label}
            onClick={() =>
              onChange({ ...config, shape: { ...config.shape, radius: preset.value } })
            }
            tone={radius === preset.value ? 'primary' : undefined}
            type="button"
            variant={radius === preset.value ? 'soft' : undefined}
          />
        ))}
      </fieldset>
      <SegmentedControl
        label="Border width"
        onChange={(next) =>
          onChange({ ...config, shape: { ...config.shape, border: next === '2' ? 2 : 1 } })
        }
        options={[
          { value: '1', label: '1 px' },
          { value: '2', label: '2 px' },
        ]}
        size="sm"
        value={String(config.shape?.border ?? 1)}
      />
    </div>
  );
}
