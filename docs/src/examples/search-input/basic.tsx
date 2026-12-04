import { useState } from 'react';
import { SearchInput } from '@ksojecki/purpose-ui/forms';

export default function SearchInputBasic() {
  const [query, setQuery] = useState('');
  return (
    <div className="max-w-xs">
      <SearchInput
        hint={query ? `Searching for “${query}”` : 'Type to search.'}
        label="Search transactions"
        onSearch={setQuery}
      />
    </div>
  );
}
