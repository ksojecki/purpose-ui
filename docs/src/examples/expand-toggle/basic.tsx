import { useId, useState } from 'react';
import { ExpandToggle } from '@ksojecki/purpose-ui/actions';
import { Input } from '@ksojecki/purpose-ui/forms';

export default function ExpandToggleBasic() {
  const [expanded, setExpanded] = useState(false);
  const filtersId = useId();
  return (
    <div className="grid gap-3">
      <div className="flex items-end gap-2">
        <Input label="Search" placeholder="Payee or note" />
        <ExpandToggle
          controls={filtersId}
          expanded={expanded}
          label="Optional filters"
          onExpandedChange={setExpanded}
          tone="neutral"
          variant="soft"
        />
      </div>
      <div className="flex flex-wrap gap-2" hidden={!expanded} id={filtersId}>
        <Input label="Min amount" type="number" />
        <Input label="Max amount" type="number" />
      </div>
    </div>
  );
}
