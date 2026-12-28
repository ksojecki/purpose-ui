import { useCallback, useState } from 'react';
import { Icon } from '../internal/Icon';
import { joinClassNames } from '../internal/classNames';
import { chartSlotForText } from '../internal/chartColour';
import { initials } from '../internal/initials';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface AvatarProps {
  /** The person's name, used for both initials and the accessible name. */
  name: string;
  /** An optional image URL. Missing or failed images fall back to initials or a person icon. */
  src?: string;
  /**
   * Frame size, from 24px (xs) to 96px (xl). Defaults to md (40px).
   *
   * @default 'md'
   */
  size?: AvatarSize;
  /**
   * Hide the avatar from assistive technology when nearby text already names the person.
   *
   * @default false
   */
  decorative?: boolean;
  /** Additional classes for the avatar frame. */
  className?: string;
}

const AVATAR_SIZE_CLASS_NAMES: Record<AvatarSize, string> = {
  xs: 'size-6 text-xs',
  sm: 'size-8 text-sm',
  md: 'size-10 text-base',
  lg: 'size-16 text-2xl',
  xl: 'size-24 text-4xl',
};

function AvatarContent({ name, src }: Pick<AvatarProps, 'name' | 'src'>) {
  const [status, setStatus] = useState<'pending' | 'loaded' | 'failed'>('pending');
  const checkCachedImage = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete) {
      setStatus(image.naturalWidth > 0 ? 'loaded' : 'failed');
    }
  }, []);

  const letters = status === 'loaded' ? '' : initials(name);
  const slot = chartSlotForText(name);

  return (
    <>
      {src && status !== 'failed' ? (
        <img
          alt=""
          className="size-full object-cover"
          hidden={status !== 'loaded'}
          onError={() => setStatus('failed')}
          onLoad={() => setStatus('loaded')}
          ref={checkCachedImage}
          src={src}
        />
      ) : null}
      {status !== 'loaded' ? (
        <span
          aria-hidden="true"
          className="flex size-full items-center justify-center font-semibold"
          style={{
            backgroundColor: `var(--chart-${slot}, var(--color-neutral))`,
            color: `var(--chart-${slot}-content, var(--color-neutral-content))`,
          }}
        >
          {letters || <Icon className="size-3/5" name="user" />}
        </span>
      ) : null}
    </>
  );
}

/** A round image of a person, with initials or a person icon when no image is available.
 *
 * @intent avatar, user picture, initials
 */
export const Avatar = ({ name, src, size = 'md', decorative = false, className }: AvatarProps) => {
  const accessibility =
    decorative || !name.trim() ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name };

  return (
    <span
      {...accessibility}
      className={joinClassNames(
        'avatar shrink-0 overflow-hidden rounded-full',
        AVATAR_SIZE_CLASS_NAMES[size],
        className,
      )}
    >
      <AvatarContent key={src} name={name} src={src} />
    </span>
  );
};
