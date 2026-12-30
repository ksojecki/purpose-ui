import { readFileSync } from 'node:fs';
import { screen } from '@testing-library/react';
import { render } from './internal/renderWithIcons';
import { MemoryRouter } from 'react-router';
import { ReactRouterProvider } from './react-router/ReactRouterProvider';
import { vi } from 'vitest';
import { FloatingActionButton } from './actions/FloatingActionButton';
import { COMBOBOX_PANEL_CLASS_NAME } from './forms/Combobox/ComboboxList';
import { TbPlus } from 'react-icons/tb';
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
  it('use a short top sheen, a 1px top highlight and the overlay elevation', () => {
    expect(css).toMatch(
      /@utility paper-overlay \{\s*background-image: linear-gradient\(\s*to bottom,\s*color-mix\(in srgb, var\(--surface-highlight\) 45%, transparent\),\s*transparent 2\.5rem\s*\);\s*box-shadow:\s*inset 0 1px 0 var\(--surface-highlight\),\s*var\(--elevation-3\);/,
    );
    expect(COMBOBOX_PANEL_CLASS_NAME).toContain('paper-overlay');
  });

  it('are applied to popovers, menus, sheets, drawers and banners', () => {
    render(
      <ReactRouterProvider>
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
        </MemoryRouter>
      </ReactRouterProvider>,
    );

    for (const text of ['Popover body', 'Dropdown body', 'Sheet body', 'Drawer body']) {
      expect(screen.getByText(text).closest('.paper-overlay')).not.toBeNull();
    }
    expect(screen.getByText('We use cookies').closest('.paper-overlay')).not.toBeNull();
  });

  it('give dialogs the same sheen', () => {
    expect(css).toMatch(
      /\.modal-box \{[^}]*color-mix\(in srgb, var\(--surface-highlight\) 45%, transparent\),\s*transparent 2\.5rem[^}]*inset 0 1px 0 var\(--surface-highlight\),/,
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
      /\.purpose-picker-selected:hover \{[^}]*box-shadow: var\(--choice-shadow, revert-layer\);/,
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
    expect(css).toContain(
      ".purpose-file-zone:not(:has(input:disabled), [data-dragging='true']) {\n  box-shadow: var(--recessed-shadow, var(--shadow-xs));",
    );
    expect(css).toContain(
      ".purpose-markdown-editor:not([data-disabled='true']) {\n  box-shadow: var(--recessed-shadow, var(--shadow-xs));",
    );
  });
});

describe('footer', () => {
  it('draws a hairline top edge in place of an inner shadow', () => {
    const { container } = render(
      <ReactRouterProvider>
        <MemoryRouter>
          <Footer text="Footer text" />
        </MemoryRouter>
      </ReactRouterProvider>,
    );

    const footer = container.querySelector('footer');
    expect(footer?.classList.contains('border-t')).toBe(true);
    expect(footer?.classList.contains('shadow-inner')).toBe(false);
  });
});

describe('choice caps', () => {
  it('fall back to daisyUI whenever choice-cap is unset', () => {
    const start = css.indexOf(' * Choice caps.');
    const end = css.indexOf(
      '}',
      css.indexOf('background-size: var(--segment-cap-sheen, revert-layer);'),
    );
    const section = css.slice(start, end);

    expect(section).toContain('var(--choice-cap)');
    expect(section).not.toMatch(/var\(--choice-cap,/);
    const declarations =
      section.match(
        /^\s+(?:background-color|background-image|background-size|box-shadow):[^;]+;/gm,
      ) ?? [];
    expect(declarations.length).toBeGreaterThanOrEqual(5);
    for (const declaration of declarations) {
      expect(declaration).toMatch(/revert-layer\)+;$/);
    }
    expect(section).toContain('light-dark(');
  });

  it('give the Range knob the cap face', () => {
    expect(css).toContain('background-color: var(--range-knob-face, revert-layer);');
    // At 0 the face mixes back to daisyUI's thumb colour for the purpose, not to base-100.
    expect(css).toMatch(
      /--range-knob-face: color-mix\(\s*in oklab,\s*var\(--choice-cap-face\) calc\(100% \* var\(--choice-cap\)\),\s*var\(--range-thumb\)\s*\);/,
    );
  });

  it('mix the selected segment back to daisyUI at 0', () => {
    expect(css).toMatch(
      /--segment-cap: color-mix\([\s\S]*?calc\(100% \* var\(--choice-cap\)\),\s*var\(--btn-bg\)\s*\);/,
    );
    expect(css).toContain('--segment-cap-sheen: calc(100% * var(--choice-cap)) 100%;');
  });
});

describe('focus ring', () => {
  it('skips programmatic focus targets and keeps every Tab stop', () => {
    expect(css).toContain("[tabindex]:not([tabindex='-1'])");
    expect(css).not.toMatch(/^\[tabindex\]:focus-visible/m);
    expect(css).toMatch(/\[tabindex='-1'\]:focus \{\s*outline: none;/);
  });

  it('keeps the default focus ring layered with :where() so inset utilities and app rules can override it', () => {
    expect(css).toMatch(
      /@layer utilities \{\s*:where\([\s\S]*?\[tabindex\]:not\(\[tabindex='-1'\]\)\s*\):focus-visible \{\s*outline: 3px solid var\(--focus-ring-color\);/,
    );
  });
});
