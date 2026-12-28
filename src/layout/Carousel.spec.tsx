import { fireEvent, screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { Carousel } from './Carousel';

const scrollIntoView = vi.fn<(options: ScrollIntoViewOptions) => void>();

beforeEach(() => {
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
});

const renderCarousel = () =>
  render(
    <Carousel label="Featured">
      <div>One</div>
      <div>Two</div>
      <div>Three</div>
    </Carousel>,
  );

const isDisabled = (name: string) => screen.getByRole('button', { name }).hasAttribute('disabled');

describe('Carousel', () => {
  it('renders a named carousel region with a list of slides', () => {
    renderCarousel();

    const region = screen.getByRole('region', { name: 'Featured' });
    expect(region.getAttribute('aria-roledescription')).toBe('carousel');
    const list = screen.getByRole('list');
    expect(list.getAttribute('role')).toBe('list');
    expect(list.className).toContain('p-1.5');
    expect(list.className).toContain('-m-1.5');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('starts with previous disabled and next enabled', () => {
    renderCarousel();

    expect(isDisabled('Previous item')).toBe(true);
    expect(isDisabled('Next item')).toBe(false);
  });

  it('scrolls to the second item and enables previous', () => {
    renderCarousel();

    fireEvent.click(screen.getByRole('button', { name: 'Next item' }));

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.instances[0]).toBe(screen.getByText('Two').parentElement);
    expect(isDisabled('Previous item')).toBe(false);
  });

  it('disables next on the last item', () => {
    renderCarousel();
    const next = screen.getByRole('button', { name: 'Next item' });

    fireEvent.click(next);
    fireEvent.click(next);

    expect(next.hasAttribute('disabled')).toBe(true);
  });

  it('is reachable and operable by keyboard', () => {
    renderCarousel();
    const next = screen.getByRole('button', { name: 'Next item' });
    next.focus();

    expect(document.activeElement).toBe(next);
    expect(next.getAttribute('type')).toBe('button');
  });

  it('follows the list when the user scrolls it', () => {
    renderCarousel();
    const slides = screen.getAllByRole('listitem');
    slides.forEach((slide, index) => {
      Object.defineProperty(slide, 'offsetLeft', { value: index * 100 });
    });
    const list = screen.getByRole('list');

    list.scrollLeft = 200;
    fireEvent.scroll(list);

    expect(isDisabled('Next item')).toBe(true);
    expect(isDisabled('Previous item')).toBe(false);
  });

  it('does not animate when the user prefers reduced motion', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({ matches: true, media: query })) as never;
    renderCarousel();

    fireEvent.click(screen.getByRole('button', { name: 'Next item' }));

    expect(scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));
    window.matchMedia = originalMatchMedia;
  });

  it('uses custom button labels', () => {
    render(
      <Carousel label="Photos" nextLabel="Weiter" previousLabel="Zurück">
        <div>One</div>
      </Carousel>,
    );

    expect(screen.getByRole('button', { name: 'Weiter' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Zurück' })).toBeTruthy();
  });
});
