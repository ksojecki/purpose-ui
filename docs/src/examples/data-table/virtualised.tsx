import { DataTable } from '@ksojecki/purpose-ui/data';

interface MetricRow {
  id: number;
  service: string;
  region: string;
  latencyMs: number;
}

const REGIONS = ['eu-central', 'eu-west', 'us-east', 'ap-south'];
const SERVICES = ['billing', 'checkout', 'ledger', 'notifications', 'search'];

const rows: MetricRow[] = Array.from({ length: 5000 }, (_, index) => ({
  id: index + 1,
  service: `${SERVICES[index % SERVICES.length]}-${String((index % 25) + 1).padStart(2, '0')}`,
  region: REGIONS[index % REGIONS.length],
  latencyMs: 12 + ((index * 37) % 240),
}));

export default function DataTableVirtualised() {
  return (
    <DataTable
      columns={[
        { key: 'id', header: '#', kind: 'number', sortable: true },
        { key: 'service', sortable: true },
        { key: 'region', sortable: true },
        {
          key: 'latencyMs',
          header: 'Latency (ms)',
          kind: 'number',
          sortable: true,
        },
      ]}
      defaultSort={{ column: 'id', direction: 'ascending' }}
      label="Service latencies"
      maxHeight={260}
      rows={rows}
      scroll="vertical"
      sortMode="client"
    />
  );
}
