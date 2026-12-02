import { useState } from 'react';
import { ColorWheel, type ColorWheelHandle } from '@ksojecki/purpose-ui/forms';
import { harmonySeeds } from '@ksojecki/purpose-ui/theme-generator';

type Follower = 'secondary' | 'accent';

export default function ColorWheelHarmony() {
  const [main, setMain] = useState('#2f6b7a');
  const [pinned, setPinned] = useState<Partial<Record<Follower, string>>>({});
  const seeds = harmonySeeds(main, 'triadic');
  const follower = (id: Follower, label: string): ColorWheelHandle => ({
    id,
    label,
    value: pinned[id] ?? seeds[id],
    kind: pinned[id] ? 'free' : 'linked',
  });
  return (
    <ColorWheel
      handles={[
        { id: 'primary', label: 'Primary', value: main, kind: 'main' },
        follower('secondary', 'Secondary'),
        follower('accent', 'Accent'),
      ]}
      hint="Secondary and accent follow the primary at 120° steps until you drag them."
      label="Chart colours"
      onChange={(id, value) => {
        if (id === 'primary') {
          setMain(value);
        } else {
          setPinned({ ...pinned, [id]: value });
        }
      }}
      size="lg"
    />
  );
}
