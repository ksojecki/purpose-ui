import { fireEvent, screen, within } from '@testing-library/react';
import { render } from '../../renderWithIcons';
import { MemoryRouter } from 'react-router';
import { generated, STARTER_CONFIG } from './generatorConfig';
import { PreviewStage, type PreviewOptions, type ThemeStyle } from './PreviewStage';

const theme = generated(STARTER_CONFIG).theme!;

beforeAll(() => {
  // jsdom has no matchMedia; a narrow screen shows one scheme at a time.
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
});

function renderStage(
  options: Partial<PreviewOptions> = {},
  onThemeStyleChange = vi.fn<(style: ThemeStyle) => void>(),
) {
  return render(
    <MemoryRouter>
      <PreviewStage
        onOptionsChange={() => undefined}
        onThemeStyleChange={onThemeStyleChange}
        options={{ view: 'light', screen: 'budget', showRoles: false, ...options }}
        theme={theme}
        themeStyle="default"
      />
    </MemoryRouter>,
  );
}

/** The nearest role label printed beside an element or one of its ancestors. */
function roleLabelOf(element: HTMLElement) {
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    const label = node.parentElement?.querySelector(':scope > [data-role-label]');
    if (label) {
      return label;
    }
  }
  return null;
}

describe('PreviewStage', () => {
  it('offers the theme style above the preview and reports the choice', () => {
    const onThemeStyleChange = vi.fn<(style: ThemeStyle) => void>();
    renderStage({}, onThemeStyleChange);
    const style = within(screen.getByRole('group', { name: 'Theme style' }));
    expect(style.getByRole('button', { name: 'Default', pressed: true })).toBeEnabled();
    fireEvent.click(style.getByRole('button', { name: 'Tactile' }));
    expect(onThemeStyleChange).toHaveBeenCalledWith('tactile');
  });

  it('paints the checked controls and progress with the accent role', () => {
    renderStage();
    const pane = within(screen.getByRole('figure', { name: 'Light preview' }));
    expect(pane.getByRole('checkbox', { name: 'Remind me' })).toHaveClass('checkbox-accent');
    expect(pane.getByRole('checkbox', { name: 'Autopay' })).toHaveClass('toggle-accent');
    expect(pane.getByRole('progressbar', { name: 'Budget used' })).toHaveClass('progress-accent');
  });

  it('labels each coloured element with its token, hidden from screen readers', () => {
    renderStage({ showRoles: true });
    const label = roleLabelOf(screen.getByRole('button', { name: 'Add' }));
    expect(label).toHaveTextContent('secondary-soft');
    expect(label).toHaveAttribute('aria-hidden', 'true');
    const autopay = screen.getByRole('checkbox', { name: 'Autopay' });
    expect(roleLabelOf(autopay)).toHaveTextContent('accent');
  });

  it('keeps the sample payments link from replacing the shared theme in the hash', () => {
    renderStage();
    expect(fireEvent.click(screen.getByRole('link', { name: 'See all payments' }))).toBe(false);
  });

  it('shows no role labels by default', () => {
    const { container } = renderStage();
    expect(container.querySelector('[data-role-label]')).toBeNull();
  });

  it('marks the active step on the workspace screen', () => {
    renderStage({ screen: 'workspace' });
    expect(screen.getByText('Wireframes').closest('[aria-current="step"]')).not.toBeNull();
  });

  it('prints each role ink ratio on the tokens screen', () => {
    renderStage({ screen: 'tokens' });
    const rows = within(screen.getByRole('table', { name: 'Light role tokens' })).getAllByRole(
      'row',
    );
    expect(rows).toHaveLength(9);
    expect(rows[1]).toHaveTextContent(/Primary.*Aa \d+\.\d\d:1/);
  });
});
