import { useState } from 'react';
import { Badge } from '@ksojecki/purpose-ui/feedback';
import { Combobox } from '@ksojecki/purpose-ui/forms';

const saved = [
  {
    value: 'home',
    label: 'Długa 12, Gdańsk',
    group: 'Saved',
    description: <Badge size="xs">Home</Badge>,
  },
];
const suggestions = ['Długa 1, Gdańsk', 'Długie Pobrzeże 5, Gdańsk', 'Długa 3, Gdynia'].map(
  (address) => ({ value: address, label: address, group: 'Suggestions' }),
);

export default function ComboboxGroups() {
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState('');
  const match = (label: string) => label.toLowerCase().includes(query.trim().toLowerCase());

  return (
    <div className="flex max-w-sm flex-col gap-2">
      <Combobox
        emptyText="No matching address"
        inputValue={query}
        label="Address"
        onInputChange={setQuery}
        onSelect={(option) => {
          setQuery(option.label);
          setPicked(option.label);
        }}
        onSubmit={setPicked}
        options={[...saved, ...suggestions].filter((option) => match(option.label))}
      />
      <p className="text-sm">Picked: {picked || 'nothing yet'}</p>
    </div>
  );
}
