import { Button, ButtonGroup } from '@ksojecki/purpose-ui/actions';
import { Table } from '@ksojecki/purpose-ui/data';
import { Alert, Badge } from '@ksojecki/purpose-ui/feedback';
import { ColorInput, Input } from '@ksojecki/purpose-ui/forms';
import { Section } from '@ksojecki/purpose-ui/layout';
import {
  SEED_ROLES,
  STATUS_ROLES,
  type ContrastPair,
  type ThemeConfigInput,
  type ThemeTokens,
} from '@ksojecki/purpose-ui/theme-generator';
import { Paragraph } from '@ksojecki/purpose-ui/typography';
import { previewStyle } from './generatorConfig';

type ColorRole = (typeof SEED_ROLES)[number] | (typeof STATUS_ROLES)[number];

const ROLE_LABELS: Record<ColorRole, string> = {
  primary: 'Primary',
  secondary: 'Secondary',
  accent: 'Accent',
  neutral: 'Neutral',
  info: 'Info',
  success: 'Success',
  warning: 'Warning',
  error: 'Error',
};

/** Seed and status colours; changing one pins it. */
export function SeedControls({
  config,
  onChange,
  seeds,
}: {
  config: ThemeConfigInput;
  onChange: (config: ThemeConfigInput) => void;
  /** Seeds after the harmony is applied, before contrast adjustment. */
  seeds: Partial<Record<ColorRole, string>> | undefined;
}) {
  const pinned = config.colors ?? {};
  const pinnedSeeds = SEED_ROLES.filter((role) => pinned[role] !== undefined);
  const pin = (role: ColorRole, value: string) =>
    onChange({ ...config, colors: { ...pinned, [role]: value } });
  const reset = () => {
    const rest = Object.fromEntries(
      Object.entries(pinned).filter(([role]) => !(SEED_ROLES as readonly string[]).includes(role)),
    );
    onChange({ ...config, colors: rest });
  };

  return (
    <Section
      actions={
        <Button
          disabled={config.harmony === undefined || pinnedSeeds.length === 0}
          onClick={reset}
          size="sm"
          type="button"
        >
          Reset to harmony
        </Button>
      }
      appearance="plain"
      description="A colour you change here stays pinned; the harmony sets the others."
      title="Colours"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {[...SEED_ROLES, ...STATUS_ROLES].map((role) => (
          <ColorInput
            hint={pinned[role] === undefined ? 'From harmony' : 'Pinned'}
            key={role}
            label={ROLE_LABELS[role]}
            onChange={(value) => pin(role, value)}
            value={pinned[role] ?? seeds?.[role] ?? '#000000'}
          />
        ))}
      </div>
    </Section>
  );
}

/** One scheme of the theme, applied to this element only. */
export function PreviewPane({ scheme, tokens }: { scheme: 'light' | 'dark'; tokens: ThemeTokens }) {
  return (
    <figure
      className="flex flex-col gap-4 rounded-box border border-(--paper-border) bg-base-100 p-4 text-base-content"
      style={previewStyle(tokens, scheme)}
    >
      <figcaption className="text-sm text-(--ink-muted)">
        {scheme === 'light' ? 'Light' : 'Dark'}
      </figcaption>
      <ButtonGroup>
        <Button purpose="save" type="button">
          Save
        </Button>
        <Button tone="secondary" type="button">
          Share
        </Button>
        <Button purpose="cancel" type="button">
          Cancel
        </Button>
      </ButtonGroup>
      <Input label="Account name" placeholder="Household" />
      <div className="flex flex-wrap gap-2">
        <Badge purpose="info">Info</Badge>
        <Badge purpose="success">Paid</Badge>
        <Badge purpose="warning">Due soon</Badge>
        <Badge purpose="error">Overdue</Badge>
      </div>
      <Alert purpose="info" variant="soft">
        Previews use the generated tokens only; the site keeps its palette.
      </Alert>
    </figure>
  );
}

/** Pairs that miss the contrast target, with their ratios. */
export function ContrastReport({ report, target }: { report: ContrastPair[]; target: string }) {
  const failures = report.filter((pair) => !pair.pass);
  return (
    <Section appearance="plain" title="Contrast">
      {failures.length === 0 ? (
        <Paragraph>Every checked pair meets {target} in light and dark.</Paragraph>
      ) : (
        <>
          <Alert purpose="warning">
            {failures.length} pairs miss {target}. The CLI check command fails on the same pairs.
          </Alert>
          <Table label="Failing contrast pairs">
            <thead>
              <tr>
                <th scope="col">Pair</th>
                <th scope="col">Mode</th>
                <th scope="col">Ratio</th>
                <th scope="col">Needs</th>
              </tr>
            </thead>
            <tbody>
              {failures.map((pair) => (
                <tr key={`${pair.scheme}-${pair.name}`}>
                  <td>{pair.name}</td>
                  <td>{pair.scheme}</td>
                  <td>{pair.ratio.toFixed(2)}</td>
                  <td>{pair.threshold}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </>
      )}
    </Section>
  );
}
