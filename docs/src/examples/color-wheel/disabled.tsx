import { ColorWheel } from '@ksojecki/purpose-ui/forms';

export default function ColorWheelDisabled() {
  return (
    <ColorWheel
      disabled
      handles={[{ id: 'brand', label: 'Brand', value: '#2563eb', kind: 'main' }]}
      label="Brand colour"
      onChange={() => undefined}
      size="sm"
    />
  );
}
