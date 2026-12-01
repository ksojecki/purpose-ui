import { DescriptionList } from '@ksojecki/purpose-ui/data';

export default function DescriptionListColumns() {
  return (
    <DescriptionList
      items={[
        { term: 'Account', description: 'Main account' },
        { term: 'File', description: 'statement-2026-03.csv' },
        { term: 'Imported', description: '12 March 2026, 214 transactions' },
        {
          term: 'Skipped',
          description:
            '3 rows already imported in an earlier file, matched by date, amount and description',
        },
      ]}
    />
  );
}
