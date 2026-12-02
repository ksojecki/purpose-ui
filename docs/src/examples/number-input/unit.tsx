import { useState } from 'react';
import { NumberInput } from '@ksojecki/purpose-ui/forms';

export default function NumberInputUnit() {
  const [weight, setWeight] = useState<number | null>(250);
  const [amount, setAmount] = useState<number | null>(null);
  return (
    <div className="grid max-w-md gap-4 sm:grid-cols-2">
      <NumberInput
        label="Target weight"
        min={1}
        onValueChange={setWeight}
        step={0.01}
        unit="g"
        value={weight}
      />
      <NumberInput
        error={amount === null ? 'Enter an amount.' : undefined}
        label="Amount"
        min={0}
        onValueChange={setAmount}
        step={0.01}
        unit="zł"
        value={amount}
      />
    </div>
  );
}
