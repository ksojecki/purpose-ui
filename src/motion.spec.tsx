import { readFileSync } from 'node:fs';
import { fireEvent, screen } from '@testing-library/react';
import { render } from './internal/renderWithIcons';
import { MemoryRouter } from 'react-router';
import { ReactRouterProvider } from './react-router/ReactRouterProvider';
import { vi } from 'vitest';
import { COMBOBOX_PANEL_CLASS_NAME } from './forms/Combobox/ComboboxList';
import { ConfirmDeletePanel } from './feedback/ConfirmDeletePanel';
import { BottomSheet } from './layout/BottomSheet';
import { Dropdown } from './navigation/Dropdown';
import { Tabs } from './navigation/Tabs';
import { ConsentBanner } from './overlays/ConsentBanner/ConsentBanner';
import { Popover } from './overlays/Popover/Popover';

const css = readFileSync('theme.css', 'utf8');

describe('motion tokens', () => {
  it('pair an exit curve with the entry curve', () => {
    expect(css).toMatch(/--motion-ease: cubic-bezier\(0\.2, 0, 0, 1\);/);
    expect(css).toMatch(/--motion-ease-exit: cubic-bezier\(0\.3, 0, 1, 1\);/);
  });

  it('define the pop-in and toast-out animations on the tokens', () => {
    expect(css).toMatch(/--animate-pop-in: pop-in var\(--motion-fast\) var\(--motion-ease\) both;/);
    expect(css).toMatch(
      /--animate-toast-out: toast-out var\(--motion-slow\) var\(--motion-ease-exit\) both;/,
    );
    expect(css).toMatch(/@keyframes toast-out \{[\s\S]*?to \{[^}]*height: 0;/);
  });

  it('switch every animate- utility off under reduced motion', () => {
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*\[class\*='animate-'\] \{\s*animation: none;/,
    );
  });
});

describe('entering content', () => {
  it('pops the combobox list in under its field', () => {
    expect(COMBOBOX_PANEL_CLASS_NAME).toContain('animate-pop-in');
    expect(COMBOBOX_PANEL_CLASS_NAME).toContain('origin-top');
  });

  it('grows popover and dropdown panels from 98% on open and shrinks them on close', () => {
    render(
      <>
        <Popover trigger="?" triggerLabel="Help">
          Popover body
        </Popover>
        <Dropdown trigger="Menu">Dropdown body</Dropdown>
      </>,
    );

    for (const text of ['Popover body', 'Dropdown body']) {
      const panel = screen.getByText(text);
      expect(panel).toHaveClass(
        'scale-[0.98]',
        '[&:popover-open]:scale-100',
        'starting:[&:popover-open]:scale-[0.98]',
        'motion-reduce:transition-none',
      );
    }
  });

  it('fades in the selected tab panel each time it is shown', () => {
    render(
      <Tabs
        items={[
          { content: 'Summary body', id: 'summary', label: 'Summary' },
          { content: 'Details body', id: 'details', label: 'Details' },
        ]}
        label="Report"
        onValueChange={vi.fn<(id: string) => void>()}
        value="summary"
      />,
    );

    for (const panel of screen.getAllByRole('tabpanel', { hidden: true })) {
      expect(panel).toHaveClass('animate-fade-in');
    }
  });

  it('fades in the bottom sheet body when it expands', () => {
    render(
      <BottomSheet defaultOpen={false} title="Route">
        Sheet body
      </BottomSheet>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Route' }));

    expect(screen.getByText('Sheet body')).toHaveClass('animate-fade-in');
    expect(screen.getByText('Sheet body')).toBeVisible();
  });

  it('slides the consent banner up and fades the delete confirmation in', () => {
    render(
      <ReactRouterProvider>
        <MemoryRouter>
          <ConsentBanner
            acceptLabel="Accept"
            body="Choose what we may measure."
            onAccept={vi.fn<() => void>()}
            onReject={vi.fn<() => void>()}
            onSettings={vi.fn<() => void>()}
            policyLink={{ label: 'Privacy policy', to: '/privacy' }}
            rejectLabel="Reject"
            settingsLabel="Settings"
            title="We use cookies"
          />
          <ConfirmDeletePanel
            cancelLabel="Keep"
            confirmLabel="Delete"
            onCancel={vi.fn<() => void>()}
            onConfirm={vi.fn<() => void>()}
          >
            Delete this budget?
          </ConfirmDeletePanel>
        </MemoryRouter>
      </ReactRouterProvider>,
    );

    expect(screen.getByText('We use cookies').closest('.animate-slide-up')).not.toBeNull();
    expect(screen.getByText('Delete this budget?')).toHaveClass('animate-fade-in');
  });
});
