import { useState } from 'react';
import { RefreshButton, RetryButton } from '@ksojecki/purpose-ui/actions';

export default function RefreshButtonBasic() {
  const [isLoading, setIsLoading] = useState(false);

  function reload() {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1200);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <RefreshButton isLoading={isLoading} onClick={reload} />
      <RetryButton isLoading={isLoading} onClick={reload} />
    </div>
  );
}
