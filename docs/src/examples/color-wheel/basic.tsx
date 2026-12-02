import { useState } from 'react';
import { ColorInput, ColorWheel } from '@ksojecki/purpose-ui/forms';

export default function ColorWheelBasic() {
  const [brand, setBrand] = useState('#2563eb');
  return (
    <div className="flex flex-wrap items-end gap-6">
      <ColorWheel
        handles={[{ id: 'brand', label: 'Brand', value: brand, kind: 'main' }]}
        hint="Drag the handle or use the arrow keys."
        label="Brand colour"
        onChange={(_, value) => setBrand(value)}
      />
      <ColorInput className="max-w-48" label="Brand" onChange={setBrand} value={brand} />
    </div>
  );
}
