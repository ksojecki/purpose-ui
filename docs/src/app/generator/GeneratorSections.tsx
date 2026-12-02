import { Button } from '@ksojecki/purpose-ui/actions';
import { Table } from '@ksojecki/purpose-ui/data';
import { Alert, Badge } from '@ksojecki/purpose-ui/feedback';
import { Input } from '@ksojecki/purpose-ui/forms';
import { Navbar, Section } from '@ksojecki/purpose-ui/layout';
import type { ContrastPair, ThemeTokens } from '@ksojecki/purpose-ui/theme-generator';
import { Heading, Paragraph } from '@ksojecki/purpose-ui/typography';
import { previewStyle } from './generatorConfig';

const PAYMENTS = [
  { name: 'Rent', amount: '2 400 zł', status: 'Paid', purpose: 'success' },
  {
    name: 'Electricity',
    amount: '310 zł',
    status: 'Due soon',
    purpose: 'warning',
  },
  { name: 'Internet', amount: '89 zł', status: 'Overdue', purpose: 'error' },
  { name: 'Insurance', amount: '120 zł', status: 'Scheduled', purpose: 'info' },
] as const;

/** A small sample app in one scheme of the theme, applied to this element only. */
export function PreviewApp({ scheme, tokens }: { scheme: 'light' | 'dark'; tokens: ThemeTokens }) {
  const schemeLabel = scheme === 'light' ? 'Light' : 'Dark';
  return (
    <figure
      aria-label={`${schemeLabel} preview`}
      className="flex min-w-0 flex-col overflow-hidden rounded-box border border-(--paper-border) bg-base-100 text-base-content"
      style={previewStyle(tokens, scheme)}
    >
      {/* Inert: the sample bar is for looking at; its brand link would otherwise navigate the docs app and drop the share hash. */}
      <div inert>
        <Navbar
          brandLabel="Household"
          brandTo="#"
          items={[
            { label: 'Overview', onClick: () => undefined },
            { label: 'Payments', onClick: () => undefined },
          ]}
        />
      </div>
      <div className="flex flex-col gap-4 p-4">
        <Heading level={3}>Payments</Heading>
        <div className="flex flex-wrap gap-2">
          <Button purpose="save" type="button">
            Save
          </Button>
          <Button purpose="create" type="button">
            Add
          </Button>
          <Button purpose="edit" type="button">
            Edit
          </Button>
          <Button purpose="delete" type="button">
            Delete
          </Button>
          <Button purpose="cancel" type="button">
            Cancel
          </Button>
        </div>
        <Input label="Account name" placeholder="Household" />
        <Table label={`${schemeLabel} preview payments`}>
          <thead>
            <tr>
              <th scope="col">Payment</th>
              <th scope="col">Amount</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {PAYMENTS.map((payment) => (
              <tr key={payment.name}>
                <td>{payment.name}</td>
                <td>{payment.amount}</td>
                <td>
                  <Badge purpose={payment.purpose}>{payment.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        <Alert purpose="info" variant="soft">
          Previews use the generated tokens only; the site keeps its palette.
        </Alert>
      </div>
      <figcaption className="sr-only">{schemeLabel}</figcaption>
    </figure>
  );
}

/** One line on how many checked pairs meet the target. */
export function contrastSummary(report: ContrastPair[], target: string) {
  const failures = report.filter((pair) => !pair.pass).length;
  return failures === 0
    ? `All ${report.length} pairs meet ${target}`
    : `${failures} of ${report.length} pairs miss ${target}`;
}

/** Every checked pair per scheme with its ratio, threshold and result. */
export function ContrastReport({ report, target }: { report: ContrastPair[]; target: string }) {
  const failures = report.filter((pair) => !pair.pass);
  return (
    <Section appearance="plain" title="Contrast report">
      {failures.length === 0 ? (
        <Paragraph>{contrastSummary(report, target)} in light and dark.</Paragraph>
      ) : (
        <Alert purpose="warning">
          {contrastSummary(report, target)}. The CLI check command fails on the same pairs.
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
          {report.map((pair) => (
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
    </Section>
  );
}
