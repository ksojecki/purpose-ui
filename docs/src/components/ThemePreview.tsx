import type { CSSProperties } from 'react';
import { Button } from '@ksojecki/purpose-ui/actions';
import { Table } from '@ksojecki/purpose-ui/data';
import { Alert, Badge } from '@ksojecki/purpose-ui/feedback';
import { Checkbox, Input, Select } from '@ksojecki/purpose-ui/forms';
import { Heading, Paragraph } from '@ksojecki/purpose-ui/typography';
import type { ThemeTokens } from '@ksojecki/purpose-ui/theme-generator';

const ROLES = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'info',
  'success',
  'warning',
  'error',
] as const;

// Literal class names so Tailwind's scanner picks them up.
const ROLE_CLASS_NAMES: Record<(typeof ROLES)[number], string> = {
  primary: 'bg-primary text-primary-content',
  secondary: 'bg-secondary text-secondary-content',
  accent: 'bg-accent text-accent-content',
  neutral: 'bg-neutral text-neutral-content',
  info: 'bg-info text-info-content',
  success: 'bg-success text-success-content',
  warning: 'bg-warning text-warning-content',
  error: 'bg-error text-error-content',
};

/**
 * Tokens as inline custom properties, so the preview uses the generated theme while `<html data-theme>` keeps
 * the site's. Tokens that `theme.css` derives on `:root` are redeclared here, or they would keep the site's values.
 */
export function previewStyle(tokens: ThemeTokens, scheme: 'light' | 'dark'): CSSProperties {
  const style: Record<string, string> = {};
  for (const [token, value] of Object.entries(tokens)) {
    if (value !== undefined) {
      style[`--${token}`] = value;
    }
  }
  style['--overlay-scrim'] =
    tokens['overlay-scrim'] ?? 'color-mix(in srgb, var(--color-base-content) 25%, transparent)';
  style['--overlay-backdrop'] = 'var(--overlay-scrim)';
  style['--focus-ring-color'] = 'color-mix(in srgb, var(--color-primary) 70%, transparent)';
  style.colorScheme = scheme;
  return style as CSSProperties;
}

function PreviewForm() {
  return (
    <div className="grid gap-3 rounded-box border border-(--paper-border) bg-base-100 p-4 sm:grid-cols-2">
      <Heading className="sm:col-span-2" level={3} size={4}>
        Invoice details
      </Heading>
      <Input hint="As it appears on the invoice." label="Customer" placeholder="Acme Ltd" />
      <Select defaultValue="pln" label="Currency">
        <option value="pln">PLN</option>
        <option value="eur">EUR</option>
      </Select>
      <Checkbox defaultChecked label="Send a copy by email" />
      <Paragraph className="text-sm text-(--ink-muted) sm:col-span-2">
        Muted text for secondary details.
      </Paragraph>
    </div>
  );
}

function PreviewTable({ label }: { label: string }) {
  return (
    <Table label={`${label} sample table`} zebra>
      <thead>
        <tr>
          <th>Number</th>
          <th>Status</th>
          <th className="text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>FV/1/2026</td>
          <td>Paid</td>
          <td className="text-right">120.00</td>
        </tr>
        <tr>
          <td>FV/2/2026</td>
          <td>Draft</td>
          <td className="text-right">84.50</td>
        </tr>
      </tbody>
    </Table>
  );
}

export interface ThemePreviewProps {
  label: string;
  scheme: 'light' | 'dark';
  tokens: ThemeTokens;
  className?: string;
}

/** Sample of the package's components in one generated theme. */
export default function ThemePreview({ label, scheme, tokens, className }: ThemePreviewProps) {
  return (
    <section
      aria-label={label}
      className={`overflow-hidden rounded-box border border-(--paper-border) bg-base-200 text-base-content ${className ?? ''}`}
      data-testid={`preview-${scheme}`}
      style={previewStyle(tokens, scheme)}
    >
      <div className="navbar paper-navbar min-h-12 gap-2 px-4">
        <span className="font-bold">{label}</span>
        <Button className="ml-auto" size="sm" tone="ghost">
          Account
        </Button>
      </div>
      <div className="flex flex-col gap-5 p-4">
        <div className="flex flex-wrap gap-2">
          <Button tone="primary">Save</Button>
          <Button tone="secondary">Share</Button>
          <Button tone="neutral">Archive</Button>
          <Button variant="outline">Cancel</Button>
          <Button tone="error" variant="soft">
            Delete
          </Button>
        </div>
        <ul className="grid grid-cols-2 gap-1 text-sm sm:grid-cols-4">
          {ROLES.map((role) => (
            <li className={`rounded-field px-2 py-1.5 ${ROLE_CLASS_NAMES[role]}`} key={role}>
              {role}
            </li>
          ))}
        </ul>
        <Alert purpose="warning" variant="soft">
          Your trial ends in 3 days.
        </Alert>
        <div className="flex flex-wrap gap-2">
          <Badge purpose="success">Paid</Badge>
          <Badge purpose="info" variant="soft">
            Draft
          </Badge>
          <Badge purpose="error" variant="outline">
            Overdue
          </Badge>
          <Badge purpose="neutral">Archived</Badge>
        </div>
        <PreviewForm />
        <PreviewTable label={label} />
      </div>
    </section>
  );
}
