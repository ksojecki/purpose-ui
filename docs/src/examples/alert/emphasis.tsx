import { Alert } from '@ksojecki/purpose-ui/feedback';

export default function AlertEmphasis() {
  return (
    <div className="flex flex-col gap-3">
      <Alert purpose="warning">Your plan ends in three days.</Alert>
      <Alert emphasis="high" purpose="error">
        The import stopped. Nothing was saved.
      </Alert>
    </div>
  );
}
