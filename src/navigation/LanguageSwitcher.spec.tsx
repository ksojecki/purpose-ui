import { fireEvent, render, screen, within } from '@testing-library/react';
import { LanguageSwitcher, type LanguageSwitcherProps } from './LanguageSwitcher';
import { NavMenuItem } from './NavMenu';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'pl', name: 'Polski' },
];

function renderSwitcher(props: Partial<LanguageSwitcherProps> = {}) {
  const onSelect = vi.fn<(code: string) => void>();
  const result = render(
    <LanguageSwitcher
      label="Language"
      languages={languages}
      onSelect={onSelect}
      value="en"
      {...props}
    />,
  );
  return { onSelect, ...result };
}

describe('LanguageSwitcher', () => {
  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'hidePopover', {
      configurable: true,
      value: vi.fn<() => void>(),
    });
  });

  it('calls onSelect with the chosen code and leaves the current value to the caller', () => {
    const { onSelect, rerender } = renderSwitcher();

    fireEvent.click(screen.getByRole('button', { name: 'Polski', hidden: true }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('pl');
    expect(
      screen.getByRole('button', { name: 'English', hidden: true }).getAttribute('aria-pressed'),
    ).toBe('true');

    rerender(
      <LanguageSwitcher label="Language" languages={languages} onSelect={onSelect} value="pl" />,
    );
    expect(
      screen.getByRole('button', { name: 'Polski', hidden: true }).getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      screen.getByRole('button', { name: 'English', hidden: true }).getAttribute('aria-pressed'),
    ).toBe('false');
  });

  it('does not store the language', () => {
    renderSwitcher();
    fireEvent.click(screen.getByRole('button', { name: 'Polski', hidden: true }));
    expect(localStorage.length).toBe(0);
  });

  it('marks each entry with its language', () => {
    renderSwitcher();
    expect(screen.getByRole('button', { name: 'Polski', hidden: true }).getAttribute('lang')).toBe(
      'pl',
    );
  });

  it('shows the current code on the dropdown trigger and names it with the label', () => {
    renderSwitcher({ value: 'pl' });

    const trigger = screen.getByRole('button', { name: 'Language: PL' });
    expect(trigger.textContent).toBe('PL');
    expect(trigger.getAttribute('aria-haspopup')).toBe('true');
  });

  it('closes the dropdown after a choice', () => {
    renderSwitcher();
    fireEvent.click(screen.getByRole('button', { name: 'Polski', hidden: true }));
    expect(HTMLElement.prototype.hidePopover).toHaveBeenCalled();
  });

  it('renders a titled column without a trigger', () => {
    render(
      <NavMenuItem label="Settings">
        <LanguageSwitcher
          label="Language"
          languages={languages}
          onSelect={() => {}}
          value="en"
          variant="column"
        />
      </NavMenuItem>,
    );

    expect(screen.getByText('Language')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Language/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Settings' })).toBeTruthy();
  });

  it('renders a megamenu item with the label as its trigger', () => {
    renderSwitcher({ variant: 'nav' });

    const trigger = screen.getByRole('button', { name: 'Language' });
    const panelId = trigger.getAttribute('popovertarget');
    const panel = document.getElementById(panelId ?? '');
    if (!panel) {
      throw new Error('Panel not found');
    }
    expect(within(panel).getByRole('button', { name: 'English', hidden: true })).toBeTruthy();
  });

  it('selects with the keyboard', () => {
    const { onSelect } = renderSwitcher({ variant: 'column' });
    const polski = screen.getByRole('button', { name: 'Polski', hidden: true });
    polski.focus();

    expect(document.activeElement).toBe(polski);
    fireEvent.click(polski, { detail: 0 });
    expect(onSelect).toHaveBeenCalledWith('pl');
  });
});
