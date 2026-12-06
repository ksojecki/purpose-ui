import { Button, IconButton } from '@ksojecki/purpose-ui/actions';
import { ColorInput } from '@ksojecki/purpose-ui/forms';
import { TbLink, TbLinkOff } from '@ksojecki/purpose-ui/icons';
import { Popover } from '@ksojecki/purpose-ui/overlays';
import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import {
  isPinned,
  pinRole,
  resetRole,
  ROLE_LABELS,
  roleValue,
  setRoleColor,
  type ColorRole,
  type Seeds,
} from './colourRoles';

interface SwatchProps {
  config: ThemeConfigInput;
  onChange: (config: ThemeConfigInput) => void;
  seeds: Seeds;
}

/** Seeds that follow the harmony until unlinked; primary is the harmony's base. */
const LINKABLE_ROLES: readonly ColorRole[] = ['secondary', 'accent', 'neutral'];

const isLinkable = (config: ThemeConfigInput, role: ColorRole) =>
  config.harmony !== undefined && LINKABLE_ROLES.includes(role);

/** Pressed while the seed follows the harmony; unlinking pins its current colour. */
function LinkToggle({
  config,
  onChange,
  role,
  value,
}: Omit<SwatchProps, 'seeds'> & {
  role: ColorRole;
  value: string;
}) {
  const linked = !isPinned(config, role);
  return (
    <IconButton
      aria-pressed={linked}
      icon={linked ? <TbLink aria-hidden="true" /> : <TbLinkOff aria-hidden="true" />}
      label={`Link ${ROLE_LABELS[role]} to harmony`}
      onClick={() => onChange(linked ? pinRole(config, role, value) : resetRole(config, role))}
      size="xs"
      type="button"
    />
  );
}

/** A colour chip with the role and hex; activating it opens the role's colour field. */
function Swatch({ config, onChange, role, seeds }: SwatchProps & { role: ColorRole }) {
  const value = roleValue(config, seeds, role);
  const resettable = !isLinkable(config, role) && isPinned(config, role) && role !== 'primary';
  return (
    <li className="flex min-w-0 items-center gap-1">
      <Popover
        contentClassName="w-72"
        trigger={
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="size-6 shrink-0 rounded-field border border-(--paper-border)"
              style={{ backgroundColor: value }}
            />
            <span className="flex min-w-0 flex-col items-start leading-tight">
              <span className="text-xs">{ROLE_LABELS[role]}</span>
              <span className="font-mono text-xs opacity-80">{value}</span>
            </span>
          </span>
        }
        triggerLabel={`${ROLE_LABELS[role]} colour, ${value}`}
        triggerPurpose="dismiss"
        triggerSize="sm"
      >
        <div className="flex flex-col gap-2">
          <ColorInput
            label={ROLE_LABELS[role]}
            onChange={(next) => onChange(setRoleColor(config, role, next))}
            value={value}
          />
          {resettable && (
            <Button onClick={() => onChange(resetRole(config, role))} size="sm" type="button">
              Reset {ROLE_LABELS[role]}
            </Button>
          )}
        </div>
      </Popover>
      {isLinkable(config, role) && (
        <LinkToggle config={config} onChange={onChange} role={role} value={value} />
      )}
    </li>
  );
}

/** A grid of swatches for the given roles. */
export function SeedSwatches({
  label,
  roles,
  ...props
}: SwatchProps & { label: string; roles: readonly ColorRole[] }) {
  return (
    <ul aria-label={label} className="grid grid-cols-2 gap-x-2 gap-y-1">
      {roles.map((role) => (
        <Swatch key={role} role={role} {...props} />
      ))}
    </ul>
  );
}
