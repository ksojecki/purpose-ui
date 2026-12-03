import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { Badge, type BadgePurpose } from './Badge';

describe('Badge', () => {
  it('gives soft badges the role soft tint and ink in theme.css', () => {
    const css = readFileSync('theme.css', 'utf8');
    expect(css).toMatch(
      /\.badge-soft\.badge-secondary \{\s*color: var\(--color-secondary-ink, var\(--color-secondary\)\);\s*background-color: var\(--color-secondary-soft\);/,
    );
  });

  it('maps every badge purpose, variant and size to daisyUI classes', () => {
    const purposes: Record<BadgePurpose, string> = {
      neutral: 'badge-neutral',
      info: 'badge-info',
      success: 'badge-success',
      warning: 'badge-warning',
      error: 'badge-error',
      tag: 'badge-secondary',
      highlight: 'badge-accent',
    };
    for (const [purpose, className] of Object.entries(purposes)) {
      const { unmount } = render(<Badge purpose={purpose as BadgePurpose}>Label</Badge>);
      const badge = screen.getByText('Label');
      expect(badge.tagName.toLowerCase()).toBe('span');
      expect(badge.classList.contains('badge')).toBe(true);
      expect(badge.classList.contains(className)).toBe(true);
      unmount();
    }

    const variants = { solid: null, soft: 'badge-soft', outline: 'badge-outline' } as const;
    for (const [variant, className] of Object.entries(variants)) {
      const { unmount } = render(<Badge variant={variant as keyof typeof variants}>Variant</Badge>);
      const badge = screen.getByText('Variant');
      expect(badge.classList.contains('badge-soft')).toBe(className === 'badge-soft');
      expect(badge.classList.contains('badge-outline')).toBe(className === 'badge-outline');
      unmount();
    }

    const sizes = { xs: 'badge-xs', sm: 'badge-sm', md: null, lg: 'badge-lg' } as const;
    for (const [size, className] of Object.entries(sizes)) {
      const { unmount } = render(<Badge size={size as keyof typeof sizes}>Size</Badge>);
      const badge = screen.getByText('Size');
      for (const other of ['badge-xs', 'badge-sm', 'badge-lg']) {
        expect(badge.classList.contains(other)).toBe(other === className);
      }
      unmount();
    }
  });

  it('defaults badges to neutral, soft and md with the caller className appended', () => {
    render(<Badge className="custom-badge">Default</Badge>);
    const badge = screen.getByText('Default');

    expect(badge.className).toBe('badge badge-neutral badge-soft custom-badge');
  });
});
