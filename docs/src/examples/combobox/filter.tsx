import { useState } from 'react';
import { Combobox } from '@ksojecki/purpose-ui/forms';

const cities = ['Gdańsk', 'Gdynia', 'Sopot', 'Pruszcz Gdański', 'Rumia', 'Reda', 'Wejherowo'].map(
  (city) => ({ value: city, label: city }),
);

export default function ComboboxFilter() {
  const [query, setQuery] = useState('');
  const options = cities.filter((city) => city.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="max-w-sm">
      <Combobox
        emptyText="No matching city"
        hint="Start typing a city name."
        inputValue={query}
        label="City"
        onInputChange={setQuery}
        onSelect={(option) => setQuery(option.label)}
        options={options}
      />
    </div>
  );
}
