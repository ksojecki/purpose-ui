import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { GeneratorToolbar } from './GeneratorToolbar';
import { generated, STARTER_CONFIG } from './generatorConfig';

describe('GeneratorToolbar', () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('applies the theme to the site from the toolbar, without opening Export', () => {
    const { theme, css } = generated(STARTER_CONFIG);
    render(
      <MemoryRouter>
        <GeneratorToolbar
          config={STARTER_CONFIG}
          css={css}
          nameError={undefined}
          onChange={() => undefined}
          report={theme?.report}
        />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Use on this site' }));
    expect(document.documentElement.dataset.theme).toBe(STARTER_CONFIG.name);
  });

  it('disables it while the config has errors', () => {
    render(
      <MemoryRouter>
        <GeneratorToolbar
          config={STARTER_CONFIG}
          css={undefined}
          nameError={undefined}
          onChange={() => undefined}
          report={undefined}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole('button', { name: 'Use on this site' })).toBeDisabled();
  });
});
