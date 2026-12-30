import { DataTable } from '@ksojecki/purpose-ui/data';

interface ActivityRow {
  month: string;
  totalSpent?: number;
  recordedAt?: Date;
  note?: string;
}

const rows: ActivityRow[] = [
  { month: 'January', totalSpent: 1200.5, recordedAt: new Date(2026, 0, 31) },
  { month: 'February', note: 'Short billing cycle', totalSpent: 980 },
];

export default function DataTableInferred() {
  return (
    <div className="flex flex-col gap-4">
      <DataTable
        getHeader={(column) => (column.key === 'totalSpent' ? 'Total spent' : undefined)}
        label="Totals"
        locale="en-GB"
        rows={rows}
        zebra
      />
      <DataTable empty="No products match the filters." label="Filtered products" rows={[]} />
    </div>
  );
}
