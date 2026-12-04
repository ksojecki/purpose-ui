import type { HTMLAttributes, ReactNode } from 'react';
import type { StatusPurpose } from '../internal/purpose';
import { joinClassNames } from '../internal/classNames';
import { STATUS_PURPOSE_ICONS } from '../internal/purposeIcons';

export type AlertVariant = 'solid' | 'soft';

/** How loud an alert is: `high` is a solid fill, `normal` a soft tint. */
export type AlertEmphasis = 'high' | 'normal';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Set to false for static notices: no live region is rendered and no role is set.
   *
   * @default true
   */
  announce?: boolean;
  children: ReactNode;
  /**
   * How loud the alert is. `high` fills it with the purpose colour, for messages that must not be
   * missed; `normal` is a soft tint, for inline messages. Takes precedence over `variant`.
   *
   * @default 'normal'
   */
  emphasis?: AlertEmphasis;
  /**
   * Replaces the purpose icon. Pass `false` to show no icon. The icon is hidden from assistive technology.
   */
  icon?: ReactNode | false;
  /**
   * Semantic meaning of the alert. Colour, icon and default live region role are derived from it.
   *
   * @default 'info'
   */
  purpose?: StatusPurpose;
  /**
   * @deprecated Use `emphasis` instead: `solid` is `high`, `soft` is `normal`. A later release removes `variant`.
   */
  variant?: AlertVariant;
}

const ALERT_PURPOSE_CLASS_NAMES: Record<StatusPurpose, string> = {
  info: 'alert-info',
  success: 'alert-success',
  warning: 'alert-warning',
  error: 'alert-error',
};

const ALERT_EMPHASIS_CLASS_NAMES: Record<AlertEmphasis, string> = {
  high: '',
  normal: 'alert-soft',
};

const VARIANT_EMPHASIS: Record<AlertVariant, AlertEmphasis> = {
  solid: 'high',
  soft: 'normal',
};

// Problems interrupt assistive tech; routine status is announced politely.
const ALERT_ROLE: Record<StatusPurpose, 'alert' | 'status'> = {
  info: 'status',
  success: 'status',
  warning: 'alert',
  error: 'alert',
};

/** `emphasis` wins, then the deprecated `variant`, then inline alerts are soft. */
function resolveEmphasis(
  emphasis: AlertEmphasis | undefined,
  variant: AlertVariant | undefined,
): AlertEmphasis {
  if (emphasis) {
    return emphasis;
  }
  if (variant) {
    return VARIANT_EMPHASIS[variant];
  }
  return 'normal';
}

function AlertIcon({
  icon,
  purpose,
}: {
  icon: ReactNode | false | undefined;
  purpose: StatusPurpose;
}) {
  if (icon === false) {
    return null;
  }
  if (icon !== undefined) {
    return (
      <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-5" data-alert-icon="">
        {icon}
      </span>
    );
  }
  const Icon = STATUS_PURPOSE_ICONS[purpose];
  return (
    <span aria-hidden="true" className="flex shrink-0" data-alert-icon="">
      <Icon className="size-5" />
    </span>
  );
}

/**
 * Shared message. Inline alerts are soft; pass `emphasis="high"` for a message that must not be
 * missed. Each purpose shows its own icon. Pass `role` to override the purpose default.
 *
 * @example
 * ```tsx
 * <Alert purpose="success">Saved.</Alert>
 * <Alert emphasis="high" purpose="error">
 *   The import stopped. Nothing was saved.
 * </Alert>
 * ```
 *
 * @intent alert, message, notice, warning, error banner
 */
export const Alert = ({
  announce = true,
  children,
  className,
  emphasis,
  icon,
  purpose = 'info',
  role,
  variant,
  ...props
}: AlertProps) => (
  <div
    role={announce ? (role ?? ALERT_ROLE[purpose]) : undefined}
    className={joinClassNames(
      'alert',
      'animate-fade-in',
      ALERT_PURPOSE_CLASS_NAMES[purpose],
      ALERT_EMPHASIS_CLASS_NAMES[resolveEmphasis(emphasis, variant)],
      className,
    )}
    {...props}
  >
    <AlertIcon icon={icon} purpose={purpose} />
    {children}
  </div>
);
