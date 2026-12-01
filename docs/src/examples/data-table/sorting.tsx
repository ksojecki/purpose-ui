import { useState } from 'react';
import { DataTable, type DataTableSort } from '@ksojecki/purpose-ui/data';
import { Pagination } from '@ksojecki/purpose-ui/navigation';

const products = [
  { id: 1, name: 'Desk lamp', category: 'Lighting', price: 129 },
  { id: 2, name: 'Notebook', category: 'Stationery', price: 18.5 },
  { id: 3, name: 'Floor lamp', category: 'Lighting', price: 349 },
  { id: 4, name: 'Pencil set', category: 'Stationery', price: 24 },
  { id: 5, name: 'Monitor arm', category: 'Office', price: 289 },
  { id: 6, name: 'Desk mat', category: 'Office', price: 59.9 },
  { id: 7, name: 'Ring light', category: 'Lighting', price: 149 },
];

type Product = (typeof products)[number];

const PAGE_SIZE = 3;

const compare = (a: Product, b: Product, column: string) =>
  column === 'price'
    ? a.price - b.price
    : String(a[column as keyof Product]).localeCompare(String(b[column as keyof Product]));

export default function DataTableSorting() {
  const [sort, setSort] = useState<DataTableSort>({ column: 'name', direction: 'ascending' });
  const [page, setPage] = useState(1);
  const sign = sort.direction === 'ascending' ? 1 : -1;
  const sorted = products.toSorted((a, b) => sign * compare(a, b, sort.column));
  const pageCount = Math.ceil(sorted.length / PAGE_SIZE);

  return (
    <div className="grid gap-3">
      <DataTable
        columns={[
          { key: 'name', sortable: true },
          { key: 'category', sortable: true },
          {
            key: 'price',
            kind: 'number',
            sortable: true,
            format: (value) => `${Number(value).toFixed(2)} zł`,
          },
        ]}
        label="Products"
        onSortChange={(next) => {
          setSort(next);
          setPage(1);
        }}
        rows={sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
        sort={sort}
      />
      <Pagination
        onPageChange={setPage}
        page={page}
        pageCount={pageCount}
        summary={`${sorted.length} products`}
      />
    </div>
  );
}
