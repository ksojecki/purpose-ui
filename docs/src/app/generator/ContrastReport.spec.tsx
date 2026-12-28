import { screen, within } from '@testing-library/react';
import { render } from '../../renderWithIcons';
import { describe, expect, it } from 'vitest';
import { ContrastReport, ContrastStatus } from './ContrastDialog';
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

describe('ContrastStatus', () => {
  const report = generated(STARTER_CONFIG).theme?.report ?? [];

  it('shows an outline report button, not a success mark, when every pair passes', () => {
    render(<ContrastStatus report={report} target="AA" />);
    const button = screen.getByRole('button', { name: 'Contrast report' });
    expect(button).not.toHaveClass('btn-ghost');
    expect(button).not.toHaveClass('btn-warning');
    expect(button).not.toHaveClass('btn-success');
  });

  it('warns how many pairs miss the target', () => {
    const failing = report.map((pair, index) => (index < 2 ? { ...pair, pass: false } : pair));
    render(<ContrastStatus report={failing} target="AA" />);
    const button = screen.getByRole('button', { name: '2 pairs miss AA' });
    expect(button.querySelector('svg')).toHaveClass('text-warning');
  });
});
