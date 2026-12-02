import { useState } from 'react';
import { NumberInput } from '@ksojecki/purpose-ui/forms';

export default function NumberInputBasic() {
  const [priority, setPriority] = useState<number | null>(1);
  return (
    <div className="max-w-xs">
      <NumberInput
        hint="Higher rules run first."
        label="Priority"
        min={0}
        onValueChange={setPriority}
        step={1}
        value={priority}
      />
    </div>
  );
}
