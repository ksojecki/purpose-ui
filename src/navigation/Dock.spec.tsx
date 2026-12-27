import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ReactRouterProvider } from '../react-router/ReactRouterProvider';
import { Dock, type DockItem } from './Dock';

const ITEMS: DockItem[] = [
  { icon: <svg data-testid="home-icon" />, label: 'Home', to: '/', end: true },
  { icon: <svg />, label: 'Map', to: '/map' },
  { icon: <svg />, label: 'Settings', to: '/settings' },
];

function renderDock(route: string, className?: string) {
  return render(
    <ReactRouterProvider>
      <MemoryRouter initialEntries={[route]}>
        <Dock className={className} items={ITEMS} label="Main" />
      </MemoryRouter>
    </ReactRouterProvider>,
  );
}

describe('Dock', () => {
  it('renders a navigation landmark named by label', () => {
    renderDock('/map');
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  it('marks the item that matches the route as the current page', () => {
    renderDock('/map');
    expect(screen.getByRole('link', { name: 'Map' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Settings' })).not.toHaveAttribute('aria-current');
  });

  it('marks the root item as current only on the root route when end is set', () => {
    renderDock('/');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  });

  it('names each link by its label and hides the icon', () => {
    renderDock('/');
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByTestId('home-icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('keeps every item at least 44px high', () => {
    renderDock('/');
    for (const link of screen.getAllByRole('link')) {
      expect(link).toHaveClass('min-h-11');
    }
  });

  it('makes every item focusable and follows a link when activated', () => {
    renderDock('/');
    const mapLink = screen.getByRole('link', { name: 'Map' });
    mapLink.focus();
    expect(mapLink).toHaveFocus();
    fireEvent.click(mapLink);
    expect(mapLink).toHaveAttribute('aria-current', 'page');
  });

  it('adds a custom class name to the landmark', () => {
    renderDock('/', 'z-20');
    expect(screen.getByRole('navigation')).toHaveClass('dock', 'z-20');
  });

  it('marks the item that matches the URL without a router', () => {
    window.history.replaceState(null, '', '/map');
    render(<Dock items={ITEMS} label="Main" />);

    expect(screen.getByRole('link', { name: 'Map' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Map' })).toHaveClass('dock-active');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    window.history.replaceState(null, '', '/');
  });
});
