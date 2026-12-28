import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { IconProvider } from '../icons';
import { tablerIcons } from '../tabler-icons';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, useNavigate } from 'react-router';
import { ReactRouterProvider } from '../react-router/ReactRouterProvider';
import { SideNav, SideNavGroup, SideNavLink, SideNavSection, type SideNavProps } from './SideNav';

function showModal(this: HTMLDialogElement) {
  this.setAttribute('open', '');
}

function closeDialog(this: HTMLDialogElement) {
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
}

HTMLDialogElement.prototype.showModal = showModal;
HTMLDialogElement.prototype.close = closeDialog;

function NavigateProbe() {
  const navigate = useNavigate();
  return (
    <button onClick={() => void navigate('/guides/start/')} type="button">
      Go to start
    </button>
  );
}

function renderNav(path = '/guides/theming/') {
  return render(
    <ReactRouterProvider>
      <MemoryRouter initialEntries={[path]}>
        <NavigateProbe />
        <SideNav label="Documentation" openLabel="Browse docs">
          <SideNavSection title="Guides">
            <SideNavLink end to="/guides/start/">
              Get started
            </SideNavLink>
            <SideNavLink end to="/guides/theming/">
              Theming
            </SideNavLink>
          </SideNavSection>
          <SideNavSection title="Forms">
            <SideNavGroup title="Text entry">
              <SideNavLink to="/components/input/">Input</SideNavLink>
            </SideNavGroup>
          </SideNavSection>
          <SideNavSection>
            <SideNavLink to="/changelog/">Changelog</SideNavLink>
          </SideNavSection>
        </SideNav>
      </MemoryRouter>
    </ReactRouterProvider>,
  );
}

function renderControlledNav(props: Partial<SideNavProps> = {}) {
  return render(
    <ReactRouterProvider>
      <MemoryRouter initialEntries={['/guides/theming/']}>
        <SideNav label="Documentation" {...props}>
          <SideNavSection title="Guides">
            <SideNavLink end to="/guides/theming/">
              Theming
            </SideNavLink>
          </SideNavSection>
        </SideNav>
      </MemoryRouter>
    </ReactRouterProvider>,
  );
}

function desktopList(container: HTMLElement) {
  return container.querySelector('nav > div.lg\\:block') as HTMLElement;
}

const hashNav = (props: Partial<SideNavProps> = {}) => (
  <SideNav label="Documentation" openLabel="Browse docs" {...props}>
    <SideNavSection title="Guides">
      <SideNavLink to="#theming">Theming</SideNavLink>
    </SideNavSection>
  </SideNav>
);

describe('SideNav', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders a named landmark with sections named by their titles', () => {
    const { container } = renderNav();

    expect(screen.getByRole('navigation', { name: 'Documentation' })).toBeTruthy();
    const list = within(desktopList(container)).getByRole('list', { name: 'Guides' });
    expect(within(list).getAllByRole('link')).toHaveLength(2);
    expect(within(desktopList(container)).getAllByRole('list').at(-1)).not.toHaveAttribute(
      'aria-labelledby',
    );
  });

  it('marks only the link of the current route', () => {
    const { container } = renderNav();
    const links = within(desktopList(container));

    expect(links.getByRole('link', { name: 'Theming' })).toHaveAttribute('aria-current', 'page');
    expect(links.getByRole('link', { name: 'Get started' })).not.toHaveAttribute('aria-current');
  });

  it('paints the current link with a gutter marker and the primary ink', () => {
    const { container } = renderNav();
    const current = within(desktopList(container)).getByRole('link', { name: 'Theming' });
    expect(current).toHaveClass(
      'font-medium',
      'text-[var(--color-primary-ink,var(--color-primary))]',
      'before:absolute',
    );
    expect(current).not.toHaveClass('bg-(--color-primary-soft)');
  });

  it("takes the marker and section titles from the theme's tokens", () => {
    const { container } = renderNav();
    const current = within(desktopList(container)).getByRole('link', { name: 'Theming' });
    expect(current).toHaveClass('before:bg-[var(--nav-marker,var(--color-primary))]');
    const title = within(desktopList(container)).getByText('Guides');
    expect(title).toHaveClass('text-[var(--heading-ink,currentColor)]');
    expect(title).not.toHaveClass('uppercase');
  });

  it('names a nested list by its group title', () => {
    const { container } = renderNav();
    const forms = within(desktopList(container)).getByRole('list', { name: 'Forms' });
    const group = within(forms).getByRole('list', { name: 'Text entry' });

    expect(within(group).getAllByRole('link')).toHaveLength(1);
  });

  it('opens the drawer from the button and reports the expanded state', () => {
    const { container } = renderNav();
    const button = screen.getByRole('button', { name: 'Browse docs' });
    const dialog = container.querySelector('dialog') as HTMLDialogElement;

    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', dialog.id);
    fireEvent.click(button);

    expect(dialog).toHaveAttribute('open');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(within(dialog).getByText('Documentation').id).toBe(
      dialog.getAttribute('aria-labelledby'),
    );
    expect(within(dialog).getByRole('navigation', { name: 'Documentation' })).toBeTruthy();
  });

  it('closes the drawer when the viewport reaches the inline breakpoint', () => {
    const query = Object.assign(new EventTarget(), { matches: false });
    const matchMedia = vi.fn<(media: string) => typeof query>(() => query);
    vi.stubGlobal('matchMedia', matchMedia);
    const { container } = renderNav();
    const dialog = container.querySelector('dialog') as HTMLDialogElement;
    fireEvent.click(screen.getByRole('button', { name: 'Browse docs' }));

    query.matches = true;
    act(() => {
      query.dispatchEvent(new Event('change'));
    });

    expect(matchMedia).toHaveBeenCalledWith('(min-width: 64rem)');
    expect(dialog).not.toHaveAttribute('open');
  });

  it('closes the drawer when the route changes', () => {
    const { container } = renderNav();
    const button = screen.getByRole('button', { name: 'Browse docs' });
    const dialog = container.querySelector('dialog') as HTMLDialogElement;
    fireEvent.click(button);

    fireEvent.click(screen.getByRole('button', { name: 'Go to start' }));

    expect(dialog).not.toHaveAttribute('open');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(within(dialog).getByRole('link', { hidden: true, name: 'Get started' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('closes the drawer with its close button form', () => {
    const { container } = renderNav();
    fireEvent.click(screen.getByRole('button', { name: 'Browse docs' }));
    const dialog = container.querySelector('dialog') as HTMLDialogElement;
    const close = within(dialog).getByRole('button', { name: 'Close' });

    expect(close.closest('form')).toHaveAttribute('method', 'dialog');
    expect(close).toHaveAttribute('type', 'submit');
  });

  it('renders no button without openLabel', () => {
    renderControlledNav({ open: false });

    expect(screen.queryByRole('button', { name: 'Browse docs' })).toBeNull();
  });

  it('shows the drawer while open is true and hides it when false', () => {
    const { container, rerender } = renderControlledNav({ open: true });
    const dialog = container.querySelector('dialog') as HTMLDialogElement;
    expect(dialog).toHaveAttribute('open');

    rerender(
      <ReactRouterProvider>
        <MemoryRouter initialEntries={['/guides/theming/']}>
          <SideNav label="Documentation" open={false}>
            <SideNavSection title="Guides">
              <SideNavLink end to="/guides/theming/">
                Theming
              </SideNavLink>
            </SideNavSection>
          </SideNav>
        </MemoryRouter>
      </ReactRouterProvider>,
    );
    expect(dialog).not.toHaveAttribute('open');
  });

  it('reports a close from the dialog through onOpenChange', () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { container } = renderControlledNav({ onOpenChange, open: true });
    const dialog = container.querySelector('dialog') as HTMLDialogElement;

    act(() => {
      dialog.close();
    });

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it('leaves the drawer closed when controlled and the parent keeps open false', () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { container } = renderControlledNav({
      onOpenChange,
      open: false,
      openLabel: 'Browse docs',
    });
    const dialog = container.querySelector('dialog') as HTMLDialogElement;

    fireEvent.click(screen.getByRole('button', { name: 'Browse docs' }));

    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(dialog).not.toHaveAttribute('open');
  });

  it('reports opening and closing through onOpenChange when uncontrolled', () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { container } = renderControlledNav({ onOpenChange, openLabel: 'Browse docs' });
    const dialog = container.querySelector('dialog') as HTMLDialogElement;

    fireEvent.click(screen.getByRole('button', { name: 'Browse docs' }));
    expect(dialog).toHaveAttribute('open');
    act(() => {
      dialog.close();
    });

    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(screen.getByRole('button', { name: 'Browse docs' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  describe('without a router', () => {
    afterEach(() => {
      window.history.replaceState(null, '', '/');
    });

    it('closes the drawer after a link to another hash', async () => {
      const { container } = render(hashNav());
      const button = screen.getByRole('button', { name: 'Browse docs' });
      const dialog = container.querySelector('dialog') as HTMLDialogElement;
      fireEvent.click(button);

      fireEvent.click(within(dialog).getByRole('link', { hidden: true, name: 'Theming' }));

      await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('keeps a drawer that starts open through hydration', async () => {
      const onOpenChange = vi.fn<(open: boolean) => void>();
      const element = (
        <IconProvider icons={tablerIcons}>{hashNav({ onOpenChange, open: true })}</IconProvider>
      );
      const container = document.body.appendChild(document.createElement('div'));
      container.innerHTML = renderToString(element);

      const root = await act(async () => hydrateRoot(container, element));

      expect(container.querySelector('dialog')).toHaveAttribute('open');
      expect(onOpenChange).not.toHaveBeenCalled();
      act(() => root.unmount());
      container.remove();
    });
  });
});
