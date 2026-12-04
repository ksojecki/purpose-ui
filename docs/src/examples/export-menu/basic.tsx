import { ExportMenu } from '@ksojecki/purpose-ui/actions';

const rows = [{ name: 'Rent', amount: 900 }];

function buildCsv() {
  const lines = rows.map((row) => `${row.name},${row.amount}`);
  return Promise.resolve(new Blob([`name,amount\n${lines.join('\n')}`], { type: 'text/csv' }));
}

function buildJson() {
  return Promise.resolve(new Blob([JSON.stringify(rows)], { type: 'application/json' }));
}

export default function ExportMenuBasic() {
  return (
    <ExportMenu
      formats={[
        { label: 'CSV', filename: 'budget.csv', getFile: buildCsv },
        { label: 'JSON', filename: 'budget.json', getFile: buildJson },
      ]}
    />
  );
}
