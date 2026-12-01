import { useState } from 'react';
import { SwatchPicker } from '@ksojecki/purpose-ui/forms';

const colors = ['primary', 'secondary', 'accent', 'info', 'success', 'warning', 'error'];

export default function SwatchPickerBasic() {
  const [color, setColor] = useState('auto');
  return (
    <SwatchPicker
      hint="Automatic picks a colour that is not in use yet."
      label="Colour"
      onChange={setColor}
      options={[
        {
          value: 'auto',
          label: 'Automatic',
          color: 'conic-gradient(var(--color-primary), var(--color-accent), var(--color-primary))',
        },
        ...colors.map((name) => ({ value: name, label: name, color: `var(--color-${name})` })),
      ]}
      value={color}
    />
  );
}
