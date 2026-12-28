import { Children, useRef, useState, type ReactNode } from 'react';
import { IconButton } from '../actions/IconButton';
import { joinClassNames } from '../internal/classNames';
import { TbChevronLeft, TbChevronRight } from 'react-icons/tb';

export interface CarouselProps {
  /** The items, one per slide. Each child is wrapped in a list item. */
  children: ReactNode;
  /** Accessible name of the carousel region. */
  label: string;
  /**
   * Accessible name of the button that scrolls to the previous item.
   *
   * @default 'Previous item'
   */
  previousLabel?: string;
  /**
   * Accessible name of the button that scrolls to the next item.
   *
   * @default 'Next item'
   */
  nextLabel?: string;
  /** Classes for the region. */
  className?: string;
}

const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Index of the item whose left edge is closest to the current scroll position. */
const findCurrentIndex = (list: HTMLElement): number => {
  let closestIndex = 0;
  let closestDistance = Number.POSITIVE_INFINITY;
  Array.from(list.children).forEach((item, index) => {
    const distance = Math.abs((item as HTMLElement).offsetLeft - list.scrollLeft);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });
  return closestIndex;
};

/**
 * A horizontally scrolling row of items that snap into place, with previous and next buttons.
 * The buttons scroll by one item and are disabled at the first and last item. Scrolling does
 * not animate when the user prefers reduced motion.
 *
 * @example
 * ```tsx
 * <Carousel label="Featured products">
 *   <ProductCard name="Kettle" />
 *   <ProductCard name="Toaster" />
 * </Carousel>
 * ```
 *
 * @intent carousel, slides, gallery
 */
export function Carousel({
  children,
  label,
  previousLabel = 'Previous item',
  nextLabel = 'Next item',
  className,
}: CarouselProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const items = Children.toArray(children);
  const lastIndex = items.length - 1;

  const scrollToItem = (index: number) => {
    const target = listRef.current?.children[index];
    if (!(target instanceof HTMLElement)) {
      return;
    }
    setCurrentIndex(index);
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  };

  const syncIndexWithScroll = () => {
    if (listRef.current) {
      setCurrentIndex(findCurrentIndex(listRef.current));
    }
  };

  return (
    <section
      aria-label={label}
      aria-roledescription="carousel"
      className={joinClassNames('flex items-center gap-2', className)}
    >
      <IconButton
        disabled={currentIndex <= 0}
        icon={<TbChevronLeft />}
        label={previousLabel}
        onClick={() => scrollToItem(currentIndex - 1)}
        purpose="neutral"
        size="sm"
        type="button"
      />
      <ul
        ref={listRef}
        role="list"
        onScroll={syncIndexWithScroll}
        className="relative flex min-w-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto p-1.5 -m-1.5 scroll-p-1.5"
      >
        {items.map((item, index) => (
          <li key={index} className="w-full shrink-0 snap-start">
            {item}
          </li>
        ))}
      </ul>
      <IconButton
        disabled={currentIndex >= lastIndex}
        icon={<TbChevronRight />}
        label={nextLabel}
        onClick={() => scrollToItem(currentIndex + 1)}
        purpose="neutral"
        size="sm"
        type="button"
      />
    </section>
  );
}
