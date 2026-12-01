import { Progress, StepList } from '@ksojecki/purpose-ui/feedback';

export default function StepListImport() {
  return (
    <div className="max-w-md space-y-2">
      <Progress className="w-full" label="Importing 2 of 4" max={4} value={2} />
      <StepList
        items={[
          { label: 'Main account', status: 'done', detail: '120 rows' },
          { label: 'Credit card', status: 'failed', detail: 'Unknown date format' },
          { label: 'Savings', status: 'active', detail: 'Importing 48 rows' },
          { label: 'Brokerage', status: 'pending' },
        ]}
        label="Import steps"
      />
    </div>
  );
}
