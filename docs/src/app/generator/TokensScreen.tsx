import { SEED_ROLES, STATUS_ROLES, type ThemeTokens } from '@ksojecki/purpose-ui/theme-generator';
import { parse, wcagContrast } from 'culori';
import { ROLE_LABELS } from './colourRoles';

const CHART_SLOTS = [1, 2, 3, 4, 5, 6] as const;
const SURFACES = ['base-100', 'base-200', 'base-300', 'navbar-bg'] as const;

function Chip({ colour, label }: { colour: string; label: string }) {
  return (
    <span className="flex flex-col items-center gap-1 text-xs">
      <span
        aria-hidden="true"
        className="h-8 w-full min-w-10 rounded-field border border-(--paper-border)"
        style={{ background: colour }}
      />
      {label}
    </span>
  );
}

/** The ink's ratio on base-100, or a dash when either is a value such as `var(--…)` that culori cannot read. */
function ratioLabel(ink: string, base: string) {
  if (!parse(ink) || !parse(base)) {
    return 'Aa –';
  }
  return `Aa ${wcagContrast(ink, base).toFixed(2)}:1`;
}

/** Each role's fill, soft and ink with the ink's ratio on base-100, then the chart colours and surfaces. */
export function TokensScreen({ scheme, tokens }: { scheme: string; tokens: ThemeTokens }) {
  const base = tokens['color-base-100'] ?? '#fff';
  return (
    <div className="flex flex-col gap-4 p-4">
      <table aria-label={`${scheme} role tokens`} className="w-full text-sm">
        <thead>
          <tr className="text-start text-xs">
            <th className="text-start font-semibold" scope="col">
              Role
            </th>
            <th className="font-semibold" scope="col">
              Fill
            </th>
            <th className="font-semibold" scope="col">
              Soft
            </th>
            <th className="text-start font-semibold" scope="col">
              Ink on base-100
            </th>
          </tr>
        </thead>
        <tbody>
          {[...SEED_ROLES, ...STATUS_ROLES].map((role) => {
            const ink = tokens[`color-${role}-ink`] ?? tokens[`color-${role}`] ?? base;
            return (
              <tr key={role}>
                <th className="py-1 text-start font-normal" scope="row">
                  {ROLE_LABELS[role]}
                </th>
                <td className="px-1 py-1">
                  <span
                    aria-hidden="true"
                    className="block h-6 rounded-field"
                    style={{ background: `var(--color-${role})` }}
                  />
                  <span className="sr-only">{`${role} fill`}</span>
                </td>
                <td className="px-1 py-1">
                  <span
                    aria-hidden="true"
                    className="block h-6 rounded-field"
                    style={{ background: `var(--color-${role}-soft)` }}
                  />
                  <span className="sr-only">{`${role} soft`}</span>
                </td>
                <td className="py-1 font-semibold" style={{ color: `var(--color-${role}-ink)` }}>
                  {ratioLabel(ink, base)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div>
        <h4 className="mb-2 text-sm font-semibold">Chart</h4>
        <div className="grid grid-cols-6 gap-2">
          {CHART_SLOTS.map((slot) => (
            <Chip colour={`var(--chart-${slot})`} key={slot} label={String(slot)} />
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-2 text-sm font-semibold">Surfaces</h4>
        <div className="grid grid-cols-4 gap-2">
          {SURFACES.map((surface) => (
            <Chip
              colour={surface === 'navbar-bg' ? 'var(--navbar-bg)' : `var(--color-${surface})`}
              key={surface}
              label={surface}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
