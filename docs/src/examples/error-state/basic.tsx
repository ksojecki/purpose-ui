import { useState } from 'react';
import { ErrorState } from '@ksojecki/purpose-ui/feedback';

export default function ErrorStateBasic() {
  const [retrying, setRetrying] = useState(false);

  function retry() {
    setRetrying(true);
    setTimeout(() => setRetrying(false), 1200);
  }

  return <ErrorState message="Could not load accounts." onRetry={retry} retrying={retrying} />;
}
