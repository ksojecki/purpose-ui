import { Button, IconButton } from '@ksojecki/purpose-ui/actions';
import { Alert } from '@ksojecki/purpose-ui/feedback';
import { ColorInput } from '@ksojecki/purpose-ui/forms';
import { TbLink, TbLinkOff, TbX } from '@ksojecki/purpose-ui/icons';
import {
  SEED_ROLES,
  STATUS_ROLES,
  type ThemeConfigInput,
} from '@ksojecki/purpose-ui/theme-generator';
import { useCallback, useEffect, useState } from 'react';
import {
  isPinned,
  pinRole,
  resetRole,
  resetToHarmony,
  ROLE_LABELS,
  roleValue,
  setRoleColor,
  type ColorRole,
  type Seeds,
} from './colourRoles';

interface TabProps {
  config: ThemeConfigInput;
  onChange: (config: ThemeConfigInput) => void;
  seeds: Seeds;
}

/** Seeds that follow the harmony until unlinked; primary is the harmony's base. */
const LINKABLE_ROLES: readonly ColorRole[] = ['secondary', 'accent', 'neutral'];

/** How long the Undo notice stays, in milliseconds. */
const NOTICE_MS = 6000;

const isLinkable = (config: ThemeConfigInput, role: ColorRole) =>
  config.harmony !== undefined && LINKABLE_ROLES.includes(role);

function roleHint(config: ThemeConfigInput, role: ColorRole) {
  if (isLinkable(config, role)) {
    return isPinned(config, role) ? 'Unlinked' : 'Linked to harmony';
  }
  if (isPinned(config, role)) {
    return 'Pinned';
  }
  if (role === 'primary' && config.harmony) {
    return 'Base of the harmony';
  }
  return (STATUS_ROLES as readonly string[]).includes(role) ? 'Generated' : 'From harmony';
}

/** Pressed while the seed follows the harmony; unlinking pins its current colour. */
function LinkToggle({
  config,
  onChange,
  role,
  value,
}: Omit<TabProps, 'seeds'> & { role: ColorRole; value: string }) {
  const linked = !isPinned(config, role);
  return (
    <IconButton
      aria-pressed={linked}
      className="mb-6"
      icon={linked ? <TbLink aria-hidden="true" /> : <TbLinkOff aria-hidden="true" />}
      label={`Link ${ROLE_LABELS[role]} to harmony`}
      onClick={() => onChange(linked ? pinRole(config, role, value) : resetRole(config, role))}
      size="sm"
      type="button"
    />
  );
}

/** One colour field per role, with a link toggle for a linkable seed or a reset for a pinned one. */
export function RoleRows({
  config,
  onChange,
  onType,
  seeds,
  roles,
}: TabProps & {
  roles: readonly ColorRole[];
  onType: (role: ColorRole, next: ThemeConfigInput) => void;
}) {
  return (
    <div className="flex flex-col divide-y divide-(--paper-border)">
      {roles.map((role) => {
        const value = roleValue(config, seeds, role);
        return (
          <div className="flex flex-wrap items-end gap-3 py-2" key={role}>
            <ColorInput
              className="min-w-0 flex-1"
              hint={roleHint(config, role)}
              label={ROLE_LABELS[role]}
              onChange={(next) => onType(role, setRoleColor(config, role, next))}
              value={value}
            />
            {isLinkable(config, role) && (
              <LinkToggle config={config} onChange={onChange} role={role} value={value} />
            )}
            {!isLinkable(config, role) && isPinned(config, role) && (
              <Button
                aria-label={`Reset ${ROLE_LABELS[role]}`}
                className="mb-6"
                onClick={() => onChange(resetRole(config, role))}
                size="sm"
                type="button"
              >
                Reset
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface UnlinkNotice {
  role: ColorRole;
  /** The config before the typed colour unlinked the seed. */
  before: ThemeConfigInput;
  /** The config the typing produced; the notice only applies while it is still the current one. */
  after: ThemeConfigInput;
}

/**
 * The Undo notice for a seed unlinked by a typed colour. It shows only while the current config is
 * the one the typing produced, so an edit anywhere else (another tab, a loaded file) retires it
 * and Undo can never roll that edit back.
 */
export function useUnlinkNotice(
  config: ThemeConfigInput,
  onChange: (config: ThemeConfigInput) => void,
) {
  const [stored, setStored] = useState<UnlinkNotice>();
  const notice = stored?.after === config ? stored : undefined;
  const close = useCallback(() => setStored(undefined), []);
  const change = (next: ThemeConfigInput) => {
    setStored(undefined);
    onChange(next);
  };
  const type = (role: ColorRole, next: ThemeConfigInput) => {
    if (isLinkable(config, role) && !isPinned(config, role)) {
      setStored({ role, before: config, after: next });
    } else if (notice?.role === role) {
      setStored({ ...notice, after: next });
    } else {
      setStored(undefined);
    }
    onChange(next);
  };
  const undo = () => {
    if (notice) {
      change(notice.before);
    }
  };
  return { notice, close, change, type, undo };
}

/** Says which seed a typed colour unlinked, with Undo; the live region stays mounted so it is announced. */
function UnlinkStatus({
  notice,
  onClose,
  onUndo,
}: {
  notice: UnlinkNotice | undefined;
  onClose: () => void;
  onUndo: () => void;
}) {
  useEffect(() => {
    if (!notice) {
      return undefined;
    }
    const timer = setTimeout(onClose, NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice, onClose]);
  return (
    <output className="block">
      {notice && (
        <Alert announce={false} purpose="info" variant="soft">
          <span className="flex-1">
            {ROLE_LABELS[notice.role]} is no longer linked to the harmony.
          </span>
          <Button onClick={onUndo} size="sm" type="button" variant="outline">
            Undo
          </Button>
          <IconButton
            icon={<TbX aria-hidden="true" />}
            label="Close notice"
            onClick={onClose}
            size="sm"
            type="button"
          />
        </Alert>
      )}
    </output>
  );
}

/** The seed list with its reset, link toggles and the Undo notice. */
export function SeedColours({
  config,
  seeds,
  unlink,
}: Omit<TabProps, 'onChange'> & { unlink: ReturnType<typeof useUnlinkNotice> }) {
  const anyPinned = SEED_ROLES.some((role) => isPinned(config, role));
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold">Seed colours</h3>
        <Button
          disabled={!config.harmony || !anyPinned}
          onClick={() => unlink.change(resetToHarmony(config))}
          size="sm"
          type="button"
          variant="outline"
        >
          Reset to harmony
        </Button>
      </div>
      <RoleRows
        config={config}
        onChange={unlink.change}
        onType={unlink.type}
        roles={SEED_ROLES}
        seeds={seeds}
      />
      <UnlinkStatus notice={unlink.notice} onClose={unlink.close} onUndo={unlink.undo} />
    </div>
  );
}
