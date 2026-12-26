import {
  sampleEvenly,
  seriesValueKey,
  TABLE_ROW_LIMIT,
  type ChartRow,
  type ChartSeries,
} from './chartSeries';

interface ChartDataTableProps {
  label: string;
  series: ChartSeries[];
  rows: ChartRow[];
}

/** Text alternative of the plot, hidden visually. */
export function ChartDataTable({ label, series, rows }: ChartDataTableProps) {
  const shown = sampleEvenly(rows, TABLE_ROW_LIMIT);
  const caption = shown.length < rows.length ? `${label} (${shown.length}/${rows.length})` : label;

  // A table ignores the 1px size of `sr-only` and would scroll the page, so the wrapper is hidden.
  return (
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">x</th>
            {series.map((item, index) => (
              <th key={seriesValueKey(index)} scope="col">
                {item.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((row, position) => (
            <tr key={position}>
              <th scope="row">{row.x}</th>
              {series.map((_item, index) => (
                <td key={seriesValueKey(index)}>{row[seriesValueKey(index)]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
