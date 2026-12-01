import { useState } from 'react';
import { ColorInput } from '@ksojecki/purpose-ui/forms';

export default function ColorInputBasic() {
  const [color, setColor] = useState('#2563eb');
  return (
    <div className="max-w-sm">
      <ColorInput
        hint="Used for the account badge."
        label="Colour"
        onChange={setColor}
        value={color}
      />
    </div>
  );
}
