import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Heading } from '../typography/Heading';
import { joinClassNames } from '../internal/classNames';
import { HEADING_INK_TEXT } from '../internal/layoutInk';

export interface HeroProps extends Omit<ComponentPropsWithoutRef<'section'>, 'title'> {
  /**
   * Use a theme-token background with padding when the hero must stand apart from the page.
   *
   * @default 'plain'
   */
  appearance?: 'plain' | 'filled';
  /** Supporting content under the title, such as a short description and actions. */
  children?: ReactNode;
  /** Extra classes for the section. */
  className?: string;
  /** Optional visual beside the text, such as an illustration or an image. */
  media?: ReactNode;
  /** The heading of the hero. */
  title: ReactNode;
}

/**
 * Introduction at the top of a page: a title, supporting content and an optional media slot.
 * Unboxed by default; `appearance="filled"` adds a theme-token background.
 *
 * @example
 * ```tsx
 * <Hero title="Plan your week" media={<img alt="" src="/week.svg" />}>
 *   <Paragraph>Keep tasks, meals and trips in one place.</Paragraph>
 * </Hero>
 * ```
 *
 * @intent hero, landing banner
 */
export function Hero({
  appearance = 'plain',
  children,
  className,
  media,
  title,
  ...rest
}: HeroProps) {
  const hasMedia = media !== undefined && media !== null;

  return (
    <section
      {...rest}
      className={joinClassNames(
        'flex flex-col items-center gap-6 py-6 md:gap-10',
        hasMedia ? 'md:flex-row' : undefined,
        appearance === 'filled'
          ? 'rounded-box bg-base-200 px-6 text-base-content md:px-10'
          : undefined,
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <Heading className={joinClassNames('font-bold', HEADING_INK_TEXT)} level={1}>
          {title}
        </Heading>
        {children}
      </div>
      {hasMedia ? (
        <div className="flex min-w-0 flex-1 justify-center self-stretch md:self-auto">{media}</div>
      ) : null}
    </section>
  );
}
