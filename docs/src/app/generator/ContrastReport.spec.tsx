import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ContrastReport } from './GeneratorSections';
import { generated, STARTER_CONFIG } from './generatorConfig';

describe('ContrastReport', () => {
  it('lists every pair with its ratio, threshold and result', () => {
    const report = generated(STARTER_CONFIG).theme?.report ?? [];
    expect(report.length).toBeGreaterThan(0);
    expect(report.every((pair) => pair.pass)).toBe(true);
    render(<ContrastReport report={report} target="AA" />);
    const rows = within(screen.getByRole('table')).getAllByRole('row');
    expect(rows).toHaveLength(report.length + 1);
    const first = within(rows[1]);
    expect(first.getByText(report[0].ratio.toFixed(2))).toBeInTheDocument();
    expect(first.getByText(String(report[0].threshold))).toBeInTheDocument();
    expect(screen.getAllByText('Pass')).toHaveLength(report.length);
  });
});
