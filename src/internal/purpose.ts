import type { ButtonTone, ButtonVariant } from '../actions/Button';

/**
 * What an action does. The purpose picks the colour role and weight, so apps never choose a tone.
 *
 * - `save`, `confirm`, `proceed`: the main step, solid primary.
 * - `create`: adding an item, soft secondary.
 * - `edit`, `retry`, `utility`, `toggle`: tools that change no data or only the view, soft neutral.
 * - `delete`: removing an item, soft error.
 * - `cancel`, `back`, `neutral`: stepping back or anything else, the default tone.
 * - `dismiss`: closing a panel or message, ghost.
 */
export type ActionPurpose =
  | 'save'
  | 'cancel'
  | 'delete'
  | 'create'
  | 'edit'
  | 'confirm'
  | 'proceed'
  | 'back'
  | 'dismiss'
  | 'retry'
  | 'utility'
  | 'toggle'
  | 'neutral';

export type StatusPurpose = 'info' | 'success' | 'warning' | 'error';

export const ACTION_PURPOSES: Record<ActionPurpose, { tone: ButtonTone; variant: ButtonVariant }> =
  {
    save: { tone: 'primary', variant: 'solid' },
    confirm: { tone: 'primary', variant: 'solid' },
    proceed: { tone: 'primary', variant: 'solid' },
    create: { tone: 'secondary', variant: 'soft' },
    edit: { tone: 'neutral', variant: 'soft' },
    retry: { tone: 'neutral', variant: 'soft' },
    utility: { tone: 'neutral', variant: 'soft' },
    toggle: { tone: 'neutral', variant: 'soft' },
    delete: { tone: 'error', variant: 'soft' },
    cancel: { tone: 'default', variant: 'solid' },
    back: { tone: 'default', variant: 'solid' },
    dismiss: { tone: 'ghost', variant: 'solid' },
    neutral: { tone: 'default', variant: 'solid' },
  };
