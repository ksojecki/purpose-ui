import { useState } from 'react';
import { ColorInput } from '@ksojecki/purpose-ui/forms';

export default function ColorInputBasic() {
  const [primary, setPrimary] = useState('#2f6b7a');

  return (
    <div className="flex max-w-xs flex-col gap-2">
      <ColorInput
        hint="Hex, such as #2f6b7a"
        label="Primary"
        onChange={setPrimary}
        value={primary}
      />
      <p className="text-sm">Selected {primary}</p>
    </div>
  );
}
