import { render, screen } from '@testing-library/react';
import { TokensScreen } from './TokensScreen';

describe('TokensScreen', () => {
  it('shows each ink ratio on base-100', () => {
    render(
      <TokensScreen
        scheme="light"
        tokens={{ 'color-base-100': '#ffffff', 'color-primary-ink': '#000000' }}
      />,
    );
    expect(screen.getByText('Aa 21.00:1')).toBeInTheDocument();
  });

  it('shows a dash instead of failing when a token is a var() alias', () => {
    render(
      <TokensScreen
        scheme="light"
        tokens={{ 'color-base-100': 'var(--color-base-200)', 'color-primary-ink': '#000000' }}
      />,
    );
    expect(screen.getAllByText('Aa –').length).toBeGreaterThan(0);
  });
});
