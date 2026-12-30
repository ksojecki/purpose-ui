import type { Key } from 'react';
import { joinClassNames } from '../../internal/classNames';
import type { ResolvedColumn } from './columnOrder';
import { resolveCellContent } from './columns';
import type { DataTableLabels } from './labels';
import { TreeCell, type FlattenedTreeRow } from './treeRows';
import type { VirtualWindow } from './virtualRows';

const NUMBER_CELL = 'whitespace-nowrap text-right tabular-nums';

function defaultRowKey<T extends object>(row: T, index: number): Key {
  const rowWithId = row as { id?: Key };
  return rowWithId.id ?? index;
}

function SpacerRow({ colSpan, height }: { colSpan: number; height: number }) {
  return (
    <tr aria-hidden="true" className="data-table-spacer">
      <td aria-hidden="true" colSpan={colSpan} style={{ height, padding: 0, border: 0 }}>
        <span className="sr-only">Spacer</span>
      </td>
    </tr>
  );
}

function TreeBodyRows<T extends object>({
  treeRows,
  startIndex,
  endIndex,
  visible,
  labels,
  onToggle,
  virtualised,
  rowHeight,
}: {
  treeRows: ReadonlyArray<FlattenedTreeRow<T>>;
  startIndex: number;
  endIndex: number;
  visible: ReadonlyArray<ResolvedColumn<T>>;
  labels: DataTableLabels;
  onToggle: (key: Key) => void;
  virtualised: boolean;
  rowHeight: number;
}) {
  const hasRootBranches = treeRows.some((item) => item.depth === 0 && item.hasChildren);
  const slicedRows = virtualised ? treeRows.slice(startIndex, endIndex) : treeRows;

  return (
    <>
      {slicedRows.map((item, sliceIndex) => {
        const rowIndex = virtualised ? startIndex + sliceIndex : sliceIndex;
        const rowClassName = joinClassNames(
          item.hasChildren && item.isExpanded ? 'bg-primary/[0.06]' : undefined,
          item.depth > 0 ? 'text-base-content/80' : undefined,
        );

        return (
          <tr
            aria-level={item.depth + 1}
            aria-rowindex={virtualised ? rowIndex + 2 : undefined}
            className={rowClassName}
            data-depth={item.depth}
            key={item.key}
            style={virtualised ? { height: rowHeight } : undefined}
          >
            {visible.map((entry, columnIndex) => {
              const content = resolveCellContent(entry.column, item.row);
              return (
                <td
                  key={entry.id}
                  className={joinClassNames(
                    entry.column.kind === 'number' ? NUMBER_CELL : undefined,
                    virtualised ? 'whitespace-nowrap' : undefined,
                    entry.column.className,
                  )}
                >
                  {columnIndex === 0 ? (
                    <TreeCell
                      hasRootBranches={hasRootBranches}
                      item={item}
                      labels={labels}
                      onToggle={onToggle}
                    >
                      {content}
                    </TreeCell>
                  ) : (
                    content
                  )}
                </td>
              );
            })}
          </tr>
        );
      })}
    </>
  );
}

function FlatBodyRows<T extends object>({
  rows,
  startIndex,
  endIndex,
  visible,
  getRowKey,
  virtualised,
  rowHeight,
}: {
  rows: readonly T[];
  startIndex: number;
  endIndex: number;
  visible: ReadonlyArray<ResolvedColumn<T>>;
  getRowKey?: (row: T, index: number) => Key;
  virtualised: boolean;
  rowHeight: number;
}) {
  const resolveKey = getRowKey ?? defaultRowKey;
  const slicedRows = virtualised ? rows.slice(startIndex, endIndex) : rows;

  return (
    <>
      {slicedRows.map((row, sliceIndex) => {
        const rowIndex = virtualised ? startIndex + sliceIndex : sliceIndex;
        return (
          <tr
            aria-rowindex={virtualised ? rowIndex + 2 : undefined}
            key={resolveKey(row, rowIndex)}
            style={virtualised ? { height: rowHeight } : undefined}
          >
            {visible.map((entry) => (
              <td
                key={entry.id}
                className={joinClassNames(
                  entry.column.kind === 'number' ? NUMBER_CELL : undefined,
                  virtualised ? 'whitespace-nowrap' : undefined,
                  entry.column.className,
                )}
              >
                {resolveCellContent(entry.column, row)}
              </td>
            ))}
          </tr>
        );
      })}
    </>
  );
}

export function DataTableBody<T extends object>({
  rows,
  treeRows,
  visible,
  getRowKey,
  labels,
  onToggle,
  virtualised,
  zebra,
  virtualWindow,
}: {
  rows: readonly T[];
  treeRows: ReadonlyArray<FlattenedTreeRow<T>> | null;
  visible: ReadonlyArray<ResolvedColumn<T>>;
  getRowKey?: (row: T, index: number) => Key;
  labels: DataTableLabels;
  onToggle: (key: Key) => void;
  virtualised: boolean;
  zebra: boolean;
  virtualWindow: VirtualWindow;
}) {
  const hasTopSpacer = virtualised && virtualWindow.topSpacerHeight > 0;
  const needsZebraParitySpacer = hasTopSpacer && zebra && virtualWindow.startIndex % 2 === 0;
  const hasBottomSpacer = virtualised && virtualWindow.bottomSpacerHeight > 0;

  return (
    <tbody>
      {hasTopSpacer ? (
        <SpacerRow colSpan={visible.length} height={virtualWindow.topSpacerHeight} />
      ) : null}
      {needsZebraParitySpacer ? <SpacerRow colSpan={visible.length} height={0} /> : null}
      {treeRows ? (
        <TreeBodyRows
          endIndex={virtualWindow.endIndex}
          labels={labels}
          onToggle={onToggle}
          rowHeight={virtualWindow.rowHeight}
          startIndex={virtualWindow.startIndex}
          treeRows={treeRows}
          virtualised={virtualised}
          visible={visible}
        />
      ) : (
        <FlatBodyRows
          endIndex={virtualWindow.endIndex}
          getRowKey={getRowKey}
          rowHeight={virtualWindow.rowHeight}
          rows={rows}
          startIndex={virtualWindow.startIndex}
          virtualised={virtualised}
          visible={visible}
        />
      )}
      {hasBottomSpacer ? (
        <SpacerRow colSpan={visible.length} height={virtualWindow.bottomSpacerHeight} />
      ) : null}
    </tbody>
  );
}
