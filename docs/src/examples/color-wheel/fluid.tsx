import { useState } from 'react';
import { ColorWheel } from '@ksojecki/purpose-ui/forms';

export default function ColorWheelFluid() {
  const [primary, setPrimary] = useState('#2f6b7a');
  const [accent, setAccent] = useState('#7a4f2f');
  return (
    <div className="max-w-sm">
      <ColorWheel
        handles={[
          { id: 'primary', label: 'Primary', value: primary, kind: 'main' },
          { id: 'accent', label: 'Accent', value: accent },
        ]}
        hint="The wheel fills this column, up to 352 px."
        label="Colours"
        onChange={(id, value) => {
          if (id === 'primary') {
            setPrimary(value);
          } else {
            setAccent(value);
          }
        }}
        size="fluid"
      />
    </div>
  );
}
