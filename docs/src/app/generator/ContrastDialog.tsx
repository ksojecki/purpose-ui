import { Button } from '@ksojecki/purpose-ui/actions';
import { Table } from '@ksojecki/purpose-ui/data';
import { Alert, Badge } from '@ksojecki/purpose-ui/feedback';
import { TbAlertTriangle } from '@ksojecki/purpose-ui/icons';
import { ModalWindow, type ModalWindowApi } from '@ksojecki/purpose-ui/overlays';
import type { ContrastPair } from '@ksojecki/purpose-ui/theme-generator';
import { Paragraph } from '@ksojecki/purpose-ui/typography';
import { useRef } from 'react';

/** The toolbar status: every pair meets the target, or how many miss it. */
export function contrastSummary(report: ContrastPair[], target: string) {
  const failures = report.filter((pair) => !pair.pass).length;
  if (failures === 0) {
    return `All ${report.length} pairs meet ${target}`;
  }
  return failures === 1 ? `1 pair misses ${target}` : `${failures} pairs miss ${target}`;
}

/** Failing pairs first, each group in report order. */
export function sortedReport(report: ContrastPair[]) {
  return [...report.filter((pair) => !pair.pass), ...report.filter((pair) => pair.pass)];
}

/** Every checked pair per scheme with its ratio, threshold and result, failing pairs first. */
export function ContrastReport({ report, target }: { report: ContrastPair[]; target: string }) {
  const failures = report.filter((pair) => !pair.pass);
  return (
    <div className="flex flex-col gap-3">
      {failures.length === 0 ? (
        <Paragraph>{contrastSummary(report, target)} in light and dark.</Paragraph>
      ) : (
        <Alert purpose="warning">
          {contrastSummary(report, target)}. The CLI build command would reject this config.
        </Alert>
      )}
      <Table label="Contrast pairs">
        <thead>
          <tr>
            <th scope="col">Pair</th>
            <th scope="col">Mode</th>
            <th scope="col">Ratio</th>
            <th scope="col">Needs</th>
            <th scope="col">Result</th>
          </tr>
        </thead>
        <tbody>
          {sortedReport(report).map((pair) => (
            <tr key={`${pair.scheme}-${pair.name}`}>
              <td>{pair.name}</td>
              <td>{pair.scheme}</td>
              <td>{pair.ratio.toFixed(2)}</td>
              <td>{pair.threshold}</td>
              <td>
                <Badge purpose={pair.pass ? 'success' : 'error'}>
                  {pair.pass ? 'Pass' : 'Fail'}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

/** The button that opens the report: with a warning icon when pairs miss the target, otherwise a plain button like Export. */
function StatusButton({
  failing,
  onOpen,
  summary,
}: {
  failing: boolean;
  onOpen: () => void;
  summary: string;
}) {
  if (failing) {
    return (
      <Button onClick={onOpen} purpose="utility" size="sm" type="button">
        <TbAlertTriangle aria-hidden="true" className="text-warning" />
        {summary}
      </Button>
    );
  }
  return (
    <Button onClick={onOpen} purpose="neutral" size="sm" type="button">
      Contrast report
    </Button>
  );
}

/** The contrast status as a button that opens the full report in a dialog. */
export function ContrastStatus({ report, target }: { report: ContrastPair[]; target: string }) {
  const dialog = useRef<ModalWindowApi>(null);
  const failing = report.some((pair) => !pair.pass);
  return (
    <>
      <StatusButton
        failing={failing}
        onOpen={() => dialog.current?.show()}
        summary={contrastSummary(report, target)}
      />
      <ModalWindow api={dialog} size="lg" title="Contrast report">
        <ContrastReport report={report} target={target} />
      </ModalWindow>
    </>
  );
}
