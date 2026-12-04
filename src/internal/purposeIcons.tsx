import type { ReactElement } from 'react';
import type { IconType } from 'react-icons';
import {
  TbArrowLeft,
  TbArrowRight,
  TbCheck,
  TbDeviceFloppy,
  TbPencil,
  TbPlus,
  TbRefresh,
  TbTrash,
  TbX,
} from '../icons';
import type { ActionPurpose } from './purpose';

interface PurposeIcon {
  icon: IconType;
  /** Arrows point the other way in right-to-left text. */
  mirrorInRtl?: boolean;
}

/**
 * Icon an `IconButton` shows for a purpose when it is not given one. `utility`, `toggle` and `neutral`
 * have none, because each of them covers many different actions.
 */
export const PURPOSE_ICONS = {
  save: { icon: TbDeviceFloppy },
  cancel: { icon: TbX },
  delete: { icon: TbTrash },
  create: { icon: TbPlus },
  edit: { icon: TbPencil },
  confirm: { icon: TbCheck },
  proceed: { icon: TbArrowRight, mirrorInRtl: true },
  back: { icon: TbArrowLeft, mirrorInRtl: true },
  dismiss: { icon: TbX },
  retry: { icon: TbRefresh },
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
  const Icon = entry.icon;
  return <Icon aria-hidden="true" className={entry.mirrorInRtl ? 'rtl:-scale-x-100' : undefined} />;
}
