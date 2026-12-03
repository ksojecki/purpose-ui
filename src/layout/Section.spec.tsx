import { render, screen } from '@testing-library/react';
import { Section } from './Section';

describe('Section', () => {
  it('merges className and forwards remaining HTML props to the section', () => {
    const { container } = render(
      <Section className="custom" data-testid="accounts" id="accounts" title="Accounts">
        Content
      </Section>,
    );

    const section = container.firstElementChild;
    expect(section?.tagName).toBe('SECTION');
    expect(section?.id).toBe('accounts');
    expect(section?.getAttribute('data-testid')).toBe('accounts');
    expect(section?.classList.contains('custom')).toBe(true);
    expect(screen.getByRole('heading', { name: 'Accounts' })).toBeTruthy();
  });

  it("colours the title from the theme's heading ink, inheriting when the theme leaves it out", () => {
    render(<Section title="Address">Body</Section>);
    expect(screen.getByRole('heading', { name: 'Address' })).toHaveClass(
      'text-[var(--heading-ink,currentColor)]',
    );
  });
});
