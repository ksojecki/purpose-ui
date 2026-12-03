import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { GeneratorToolbar } from './GeneratorToolbar';
import { generated, STARTER_CONFIG } from './generatorConfig';

function renderToolbar(config: ThemeConfigInput, valid = true) {
  const { theme, css } = generated(config);
  return (
    <MemoryRouter>
      <GeneratorToolbar
        config={config}
        css={valid ? css : undefined}
        nameError={undefined}
        onChange={() => undefined}
        report={theme?.report}
      />
    </MemoryRouter>
  );
}

describe('GeneratorToolbar', () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('applies the theme to the site from the toolbar, without opening Export', () => {
    render(renderToolbar(STARTER_CONFIG));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Use on this site' }));
    expect(document.documentElement.dataset.theme).toBe(STARTER_CONFIG.name);
  });

  it('keeps the site in step with later changes while checked', () => {
    const { rerender } = render(renderToolbar(STARTER_CONFIG));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Use on this site' }));
    rerender(renderToolbar({ ...STARTER_CONFIG, name: 'renamed' }));
    expect(document.documentElement.dataset.theme).toBe('renamed');
    expect(localStorage.getItem('ui-docs-custom-theme')).toContain('renamed');
  });

  it('switches the site back to its earlier palette when unchecked', () => {
    document.documentElement.dataset.theme = 'budget';
    const { rerender } = render(renderToolbar(STARTER_CONFIG));
    const checkbox = screen.getByRole('checkbox', { name: 'Use on this site' });
    fireEvent.click(checkbox);
    fireEvent.click(checkbox);
    rerender(renderToolbar({ ...STARTER_CONFIG, name: 'renamed' }));
    expect(document.documentElement.dataset.theme).toBe('budget');
    expect(checkbox).not.toBeChecked();
  });

  it('disables it while the config has errors', () => {
    render(renderToolbar(STARTER_CONFIG, false));
    expect(screen.getByRole('checkbox', { name: 'Use on this site' })).toBeDisabled();
  });
});
