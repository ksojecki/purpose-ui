import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { FloatingActionButton } from './actions/FloatingActionButton';
import { COMBOBOX_PANEL_CLASS_NAME } from './forms/Combobox/ComboboxList';
import { TbPlus } from './icons';
import { BottomSheet } from './layout/BottomSheet';
import { Disclosure } from './layout/Disclosure';
import { Footer } from './layout/Footer';
import { PageHeader } from './layout/PageHeader';
import { Section } from './layout/Section';
import { Dropdown } from './navigation/Dropdown';
import { ConsentBanner } from './overlays/ConsentBanner/ConsentBanner';
import { Drawer } from './overlays/Drawer/Drawer';
import { Popover } from './overlays/Popover/Popover';

const css = readFileSync('theme.css', 'utf8');

describe('framed panels', () => {
  it('share the paper panel with Card', () => {
    const { container } = render(
      <>
        <Section title="Accounts">Body</Section>
        <PageHeader title="Budget" />
        <Disclosure bordered summary="More">
          Body
        </Disclosure>
      </>,
    );

    const [section, header, disclosure] = Array.from(container.children);
    for (const panel of [section, header, disclosure]) {
      expect(panel.classList.contains('paper-panel')).toBe(true);
    }
    expect(css).toMatch(/\.card,\s*\.paper-panel \{[^}]*box-shadow: var\(--paper-shadow\);/);
  });

  it('stays unboxed when plain', () => {
    const { container } = render(
      <Section appearance="plain" title="Accounts">
        Body
      </Section>,
    );

    expect(container.firstElementChild?.classList.contains('paper-panel')).toBe(false);
  });
});

describe('floating surfaces', () => {
  it('use the overlay highlight and elevation', () => {
    expect(css).toMatch(
      /@utility paper-overlay \{\s*background-image: linear-gradient\(to bottom, var\(--surface-highlight\), transparent\);\s*box-shadow: var\(--elevation-3\);/,
    );
    expect(COMBOBOX_PANEL_CLASS_NAME).toContain('paper-overlay');
  });

  it('are applied to popovers, menus, sheets, drawers and banners', () => {
    render(
      <MemoryRouter>
        <Popover trigger="?" triggerLabel="Help">
          Popover body
        </Popover>
        <Dropdown trigger="Menu">Dropdown body</Dropdown>
        <BottomSheet title="Filters">Sheet body</BottomSheet>
        <Drawer onOpenChange={vi.fn<(open: boolean) => void>()} open title="Panel">
          Drawer body
        </Drawer>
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
      </MemoryRouter>,
    );

    for (const text of ['Popover body', 'Dropdown body', 'Sheet body', 'Drawer body']) {
      expect(screen.getByText(text).closest('.paper-overlay')).not.toBeNull();
    }
    expect(screen.getByText('We use cookies').closest('.paper-overlay')).not.toBeNull();
  });

  it('give dialogs the overlay highlight', () => {
    expect(css).toMatch(
      /\.modal-box \{[^}]*background-image: linear-gradient\(to bottom, var\(--surface-highlight\), transparent\);/,
    );
  });

  it('lift the floating action button above the page and flatten it when pressed', () => {
    render(<FloatingActionButton icon={<TbPlus />} label="New" />);

    expect(screen.getByRole('button', { name: 'New' }).classList.contains('floating-action')).toBe(
      true,
    );
    expect(css).toMatch(
      /\.floating-action\.floating-action\.btn:not\([^{]*:active[^{]*\) \{\s*box-shadow:\s*inset 0 1px 0 var\(--surface-highlight\),\s*var\(--elevation-3\);/,
    );
  });
});

describe('selected and current states', () => {
  it('recess the current menu row and raise the selected calendar day', () => {
    expect(css).toMatch(
      /\.menu li > :is\(\.menu-active, \[aria-current\]:not\(\[aria-current='false'\]\)\) \{\s*box-shadow: var\(--recessed-shadow, revert-layer\);/,
    );
    expect(css).toMatch(
      /\.cally ::part\(selected\):hover \{[^}]*box-shadow: var\(--choice-shadow, revert-layer\);/,
    );
  });
});

describe('tracks and keys', () => {
  it('recess Range and Progress tracks and raise Kbd only in Tactile', () => {
    for (const selector of [
      '.range::-webkit-slider-runnable-track',
      '.range::-moz-range-track',
      '.progress',
    ]) {
      expect(css).toContain(`${selector} {\n  box-shadow: var(--recessed-shadow, revert-layer);`);
    }
    expect(css).toContain('.kbd {\n  box-shadow: var(--choice-shadow, revert-layer);');
  });
});

describe('footer', () => {
  it('draws a hairline top edge in place of an inner shadow', () => {
    const { container } = render(
      <MemoryRouter>
        <Footer text="Footer text" />
      </MemoryRouter>,
    );

    const footer = container.querySelector('footer');
    expect(footer?.classList.contains('border-t')).toBe(true);
    expect(footer?.classList.contains('shadow-inner')).toBe(false);
  });
});
