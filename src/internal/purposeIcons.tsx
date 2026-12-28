import type { ReactElement } from 'react';
import { Icon, type IconName } from './Icon';
import type { ActionPurpose, StatusPurpose } from './purpose';

interface PurposeIcon {
  icon: IconName;
  /** Arrows point the other way in right-to-left text. */
  mirrorInRtl?: boolean;
}

/**
 * Icon an `IconButton` shows for a purpose when it is not given one. `utility`, `toggle` and `neutral`
 * have none, because each of them covers many different actions.
 */
export const PURPOSE_ICONS = {
  save: { icon: 'save' },
  cancel: { icon: 'close' },
  delete: { icon: 'trash' },
  create: { icon: 'plus' },
  edit: { icon: 'pencil' },
  confirm: { icon: 'check' },
  proceed: { icon: 'arrowRight', mirrorInRtl: true },
  back: { icon: 'arrowLeft', mirrorInRtl: true },
  dismiss: { icon: 'close' },
  retry: { icon: 'refresh' },
} as const satisfies Partial<Record<ActionPurpose, PurposeIcon>>;

/** Purposes that have a default icon, so `IconButton` does not need an `icon` for them. */
export type DefaultIconPurpose = keyof typeof PURPOSE_ICONS;

const PURPOSE_ICON_LOOKUP: Partial<Record<ActionPurpose, PurposeIcon>> = PURPOSE_ICONS;

/** The default icon element for a purpose, or nothing when the purpose has none. */
export function purposeIcon(purpose: ActionPurpose | undefined): ReactElement | undefined {
  if (purpose === undefined) {
    return undefined;
  }
  const entry = PURPOSE_ICON_LOOKUP[purpose];
  if (entry === undefined) {
    return undefined;
  }
  return <Icon className={entry.mirrorInRtl ? 'rtl:-scale-x-100' : undefined} name={entry.icon} />;
}

/** Icon an `Alert` shows for its purpose, so purposes differ by shape as well as colour. */
export const STATUS_PURPOSE_ICONS: Record<StatusPurpose, IconName> = {
  info: 'infoCircle',
  success: 'checkCircle',
  warning: 'alertTriangle',
  error: 'alertCircle',
};
