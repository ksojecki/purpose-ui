import { useState } from 'react';
import { Button } from '@ksojecki/purpose-ui/actions';
import { Checkbox } from '@ksojecki/purpose-ui/forms';
import { UnsavedChangesGuard, type NavigationBlocker } from '@ksojecki/purpose-ui/overlays';

export default function UnsavedChangesGuardBasic() {
  const [isDirty, setIsDirty] = useState(false);
  const [blocked, setBlocked] = useState(false);

  // A router builds this object; here a button stands in for a blocked navigation.
  const blocker: NavigationBlocker = {
    state: blocked ? 'blocked' : 'unblocked',
    proceed: () => {
      setBlocked(false);
      setIsDirty(false);
    },
    reset: () => setBlocked(false),
  };

  return (
    <div className="flex flex-col gap-3">
      <Checkbox
        checked={isDirty}
        label="The form has unsaved changes"
        onChange={(event) => setIsDirty(event.target.checked)}
      />
      <div>
        <Button onClick={() => (isDirty ? setBlocked(true) : undefined)} purpose="neutral">
          Try to leave
        </Button>
      </div>
      <UnsavedChangesGuard blocker={blocker} when={isDirty} />
    </div>
  );
}
