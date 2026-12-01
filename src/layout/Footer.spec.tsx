import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { Footer } from './Footer';

function renderFooter(props: Partial<Parameters<typeof Footer>[0]> = {}) {
  return render(
    <MemoryRouter>
      <Footer text="Footer text" {...props} />
    </MemoryRouter>,
  );
}

describe('Footer', () => {
  it('renders action buttons that call their handlers', () => {
    const onClick = vi.fn<() => void>();
    renderFooter({ actions: [{ label: 'Privacy settings', onClick }] });

    fireEvent.click(screen.getByRole('button', { name: 'Privacy settings' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('shows links and actions together when there are no sections', () => {
    renderFooter({
      actions: [{ label: 'Privacy settings', onClick: vi.fn<() => void>() }],
      links: [{ label: 'Privacy policy', to: '/privacy' }],
    });

    expect(screen.getByRole('link', { name: 'Privacy policy' }).getAttribute('href')).toBe(
      '/privacy',
    );
    expect(screen.getByRole('button', { name: 'Privacy settings' })).not.toBeNull();
  });

  it('keeps showing actions when sections replace the plain links', () => {
    renderFooter({
      actions: [{ label: 'Privacy settings', onClick: vi.fn<() => void>() }],
      links: [{ label: 'Ignored link', to: '/ignored' }],
      sections: [{ links: [{ label: 'Section link', to: '/section' }], title: 'Section' }],
    });

    expect(screen.queryByRole('link', { name: 'Ignored link' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Section link' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Privacy settings' })).not.toBeNull();
  });
});
