import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ReactRouterProvider } from '../react-router/ReactRouterProvider';
import { vi } from 'vitest';
import { Footer } from './Footer';

function renderFooter(props: Partial<Parameters<typeof Footer>[0]> = {}) {
  return render(
    <ReactRouterProvider>
      <MemoryRouter>
        <Footer text="Footer text" {...props} />
      </MemoryRouter>
    </ReactRouterProvider>,
  );
}

describe('Footer', () => {
  it('renders action buttons that call their handlers', () => {
    const onClick = vi.fn<() => void>();
    renderFooter({ actions: [{ label: 'Privacy settings', onClick }] });

    const button = screen.getByRole('button', { name: 'Privacy settings' });
    expect(button.getAttribute('type')).toBe('button');
    fireEvent.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('shows links and actions together when there are no sections', () => {
    renderFooter({
      actions: [{ label: 'Privacy settings', onClick: vi.fn<() => void>() }],
      links: [
        { label: 'Privacy policy', to: '/privacy' },
        { external: true, label: 'Source', to: 'https://github.com/ksojecki/purpose-ui' },
      ],
    });

    expect(screen.getByRole('link', { name: 'Privacy policy' }).getAttribute('href')).toBe(
      '/privacy',
    );
    const external = screen.getByRole('link', { name: 'Source' });
    expect(external.getAttribute('target')).toBe('_blank');
    expect(external.getAttribute('rel')).toBe('noreferrer');
    expect(screen.getByRole('button', { name: 'Privacy settings' })).not.toBeNull();
  });

  it('renders sections as lists with role="list" and keeps actions when sections replace plain links', () => {
    renderFooter({
      actions: [{ label: 'Privacy settings', onClick: vi.fn<() => void>() }],
      links: [{ label: 'Ignored link', to: '/ignored' }],
      sections: [{ links: [{ label: 'Section link', to: '/section' }], title: 'Section' }],
    });

    expect(screen.queryByRole('link', { name: 'Ignored link' })).toBeNull();
    const list = screen.getByRole('list');
    expect(within(list).getByRole('link', { name: 'Section link' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Privacy settings' })).not.toBeNull();
  });

  it('aligns content inside PageContainer using the width prop', () => {
    const { container } = renderFooter({ width: 'wide' });

    const containerElement = container.querySelector('footer > div');
    expect(containerElement?.className).toContain('max-w-6xl');
  });

  it('renders plain anchors and keeps target and rel on external links without a router', () => {
    render(
      <Footer
        links={[
          { label: 'Privacy policy', to: '/privacy' },
          { external: true, label: 'Source', to: 'https://github.com/ksojecki/purpose-ui' },
        ]}
      />,
    );

    expect(screen.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
    const external = screen.getByRole('link', { name: 'Source' });
    expect(external).toHaveAttribute('target', '_blank');
    expect(external).toHaveAttribute('rel', 'noreferrer');
  });
});
