import { useState } from 'react';
import { FilterGroup } from '@ksojecki/purpose-ui/forms';

export default function FilterGroupBasic() {
  const [status, setStatus] = useState('');

  return (
    <FilterGroup
      label="Status"
      onChange={setStatus}
      options={[
        { value: 'open', label: 'Open' },
        { value: 'closed', label: 'Closed' },
        { value: 'archived', label: 'Archived' },
      ]}
      resetLabel="Clear status"
      value={status}
    />
  );
}
