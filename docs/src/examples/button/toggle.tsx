import { useState } from 'react';
import { Button } from '@ksojecki/purpose-ui/actions';

export default function ButtonToggle() {
  const [showHidden, setShowHidden] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        onClick={() => setShowHidden((current) => !current)}
        pressed={showHidden}
        purpose="toggle"
      >
        Show hidden items
      </Button>
      <span aria-live="polite">
        {showHidden ? 'Hidden items are shown.' : 'Hidden items are not shown.'}
      </span>
    </div>
  );
}
