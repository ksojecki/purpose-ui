import { useState } from 'react';
import { DataTable } from '@ksojecki/purpose-ui/data';

interface ShipmentRow {
  id: string;
  destination: string;
  carrier: string;
  weightKg: number;
}

const shipments: ShipmentRow[] = [
  { id: 'SH-104', destination: 'Gdansk', carrier: 'Baltic Post', weightKg: 4.2 },
  { id: 'SH-105', destination: 'Krakow', carrier: 'Vistula Freight', weightKg: 11.8 },
  { id: 'SH-106', destination: 'Poznan', carrier: 'Baltic Post', weightKg: 2.5 },
];

export default function DataTableReordering() {
  const [columnOrder, setColumnOrder] = useState(['id', 'destination', 'carrier', 'weightKg']);

  return (
    <DataTable
      columnOrder={columnOrder}
      columns={[
        { key: 'id', header: 'ID', reorderable: false },
        { key: 'destination', sortable: true },
        { key: 'carrier', sortable: true },
        { key: 'weightKg', header: 'Weight (kg)', kind: 'number', sortable: true },
      ]}
      label="Shipments"
      onColumnOrderChange={setColumnOrder}
      rows={shipments}
      sortMode="client"
    />
  );
}
