import { fireEvent, screen } from '@testing-library/react';
import { render } from '../../renderWithIcons';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { DocsShell } from './DocsShell';
import { SiteLayout } from './SiteLayout';

function showModal(this: HTMLDialogElement) {
  this.setAttribute('open', '');
}

function closeDialog(this: HTMLDialogElement) {
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
}

function renderSite(initialPath: string) {
  const router = createMemoryRouter(
    [
      {
        children: [
          { element: <DocsShell />, children: [{ element: <p>Sidebar page</p>, path: 'docs' }] },
          { element: <p>Plain page</p>, path: 'plain' },
        ],
        element: <SiteLayout />,
        path: '/',
      },
    ],
    { initialEntries: [initialPath] },
  );
  return render(<RouterProvider router={router} />);
}

describe('DocsHeader sidebar button', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = showModal;
    HTMLDialogElement.prototype.close = closeDialog;
  });

  it('offers the sidebar button on pages that render the sidebar', () => {
    renderSite('/docs');

    const button = screen.getByRole('button', { name: 'Browse docs' });
    expect(button).toHaveClass('lg:hidden');
    expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('hides the sidebar button on pages without a sidebar', () => {
    renderSite('/plain');

    expect(screen.queryByRole('button', { name: 'Browse docs' })).toBeNull();
  });

  it('opens the sidebar drawer from the header button', () => {
    const { container } = renderSite('/docs');
    const button = screen.getByRole('button', { name: 'Browse docs' });
    const dialog = container.querySelector('dialog') as HTMLDialogElement;

    fireEvent.click(button);

    expect(dialog).toHaveAttribute('open');
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });
});
