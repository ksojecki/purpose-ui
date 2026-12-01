import { useState } from 'react';
import { SwatchPicker } from '@ksojecki/purpose-ui/forms';

const palette = [
  { value: '#0f766e', label: 'Teal', usedBy: 'Groceries' },
  { value: '#1d4ed8', label: 'Blue', usedBy: 'Transport, Travel' },
  { value: '#a16207', label: 'Amber' },
  { value: '#be185d', label: 'Pink' },
];

export default function SwatchPickerUsed() {
  const [color, setColor] = useState<string>();
  return (
    <SwatchPicker
      label="Category colour"
      onChange={setColor}
      options={palette.map(({ value, label, usedBy }) => ({
        value,
        label,
        color: value,
        description: usedBy ? `Used by ${usedBy}` : undefined,
        marked: usedBy !== undefined,
      }))}
      size="sm"
      value={color}
    />
  );
}
