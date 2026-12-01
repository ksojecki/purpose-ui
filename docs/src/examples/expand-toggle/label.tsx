import { useId, useState } from 'react';
import { ExpandToggle } from '@ksojecki/purpose-ui/actions';

const accounts = ['Checking', 'Savings', 'Credit card', 'Brokerage', 'Cash'];

export default function ExpandToggleLabel() {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const visible = expanded ? accounts : accounts.slice(0, 2);
  return (
    <div className="grid max-w-xs gap-2">
      <ul className="grid gap-1" id={listId}>
        {visible.map((account) => (
          <li key={account}>{account}</li>
        ))}
      </ul>
      <ExpandToggle
        controls={listId}
        expanded={expanded}
        fullWidth
        label={expanded ? 'Show top accounts' : `Show all ${accounts.length} accounts`}
        onExpandedChange={setExpanded}
        showLabel
        size="sm"
        tone="neutral"
        variant="soft"
      />
    </div>
  );
}
