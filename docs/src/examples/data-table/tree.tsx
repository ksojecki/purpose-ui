import { DataTable, type DataTableColumn } from '@ksojecki/purpose-ui/data';

interface IngredientRow {
  id: string;
  name: string;
  amount: string;
  children?: IngredientRow[];
}

const rows: IngredientRow[] = [
  { id: 'flour', name: 'Wheat flour', amount: '160 g' },
  { id: 'sugar', name: 'Sugar', amount: '120 g' },
  {
    id: 'cream',
    name: 'Vanilla cream',
    amount: '80 g',
    children: [
      { id: 'milk', name: 'Milk', amount: '64 ml' },
      { id: 'yolks', name: 'Egg yolks', amount: '12.8 g' },
      { id: 'cream-sugar', name: 'Sugar', amount: '12.8 g' },
    ],
  },
];

const columns: Array<DataTableColumn<IngredientRow>> = [
  { key: 'name', header: 'Ingredient' },
  { key: 'amount', header: 'Amount', kind: 'number' },
];

export default function DataTableTreeExample() {
  return (
    <DataTable
      columns={columns}
      defaultExpanded="all"
      getSubRows={(row) => row.children}
      label="Ingredients"
      rows={rows}
    />
  );
}
