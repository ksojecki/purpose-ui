import { Table } from '@ksojecki/purpose-ui/data';
import { Alert, Badge } from '@ksojecki/purpose-ui/feedback';
import { Heading, Paragraph } from '@ksojecki/purpose-ui/typography';
import type { ContrastTarget, GeneratedTheme } from '@ksojecki/purpose-ui/theme-generator';

function Summary({ theme, target }: { theme: GeneratedTheme; target: ContrastTarget }) {
  const failures = theme.report.filter((pair) => !pair.pass).length;
  if (failures === 0) {
    return (
      <Paragraph>
        All {theme.report.length} pairs meet their thresholds: {target} for text, 3:1 for
        boundaries.
      </Paragraph>
    );
  }
  return (
    <Alert purpose="warning" variant="soft">
      {failures === 1 ? '1 pair fails' : `${failures} pairs fail`}. purpose-ui-theme build rejects
      this config unless you pass --allow-contrast-failures.
    </Alert>
  );
}

/** Every required pair of both schemes, failing pairs first, with a text result. */
export default function ThemeContrast({
  theme,
  target,
}: {
  theme: GeneratedTheme;
  target: ContrastTarget;
}) {
  const pairs = theme.report.toSorted((a, b) => Number(a.pass) - Number(b.pass));
  return (
    <section aria-labelledby="contrast-heading" className="flex flex-col gap-4">
      <Heading id="contrast-heading" level={2} size={3}>
        Contrast
      </Heading>
      <Summary target={target} theme={theme} />
      <Table label="Contrast pairs" zebra>
        <thead>
          <tr>
            <th>Scheme</th>
            <th>Pair</th>
            <th className="text-right">Ratio</th>
            <th className="text-right">Needs</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {pairs.map((pair) => (
            <tr key={`${pair.scheme}-${pair.name}`}>
              <td>{pair.scheme}</td>
              <td>{pair.name}</td>
              <td className="text-right tabular-nums">{pair.ratio.toFixed(2)}:1</td>
              <td className="text-right tabular-nums">{pair.threshold}:1</td>
              <td>
                <Badge purpose={pair.pass ? 'success' : 'error'} size="sm" variant="soft">
                  {pair.pass ? 'Pass' : 'Fail'}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </section>
  );
}
