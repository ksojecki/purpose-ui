import { useState } from 'react';
import { Button } from '@ksojecki/purpose-ui/actions';
import { ColorInput, Input, Select } from '@ksojecki/purpose-ui/forms';
import { Disclosure } from '@ksojecki/purpose-ui/layout';
import { Paragraph } from '@ksojecki/purpose-ui/typography';
import {
  OPAQUE_COLOR_TOKENS,
  THEME_TOKENS,
  type GeneratedTheme,
  type Scheme,
  type ThemeConfig,
  type ThemeToken,
} from '@ksojecki/purpose-ui/theme-generator';

type SetOverride = (scheme: Scheme, token: ThemeToken, value: string | undefined) => void;

interface Override {
  scheme: Scheme;
  token: ThemeToken;
  value: string;
}

function listOverrides(config: ThemeConfig): Override[] {
  return (['light', 'dark'] as const).flatMap((scheme) =>
    THEME_TOKENS.flatMap((token) => {
      const value = config.overrides?.[scheme]?.[token];
      return value === undefined ? [] : [{ scheme, token, value }];
    }),
  );
}

function OverrideRow({
  scheme,
  token,
  value,
  setOverride,
}: Override & { setOverride: SetOverride }) {
  const label = `${token} (${scheme})`;
  return (
    <div className="flex items-end gap-2">
      <div className="min-w-0 flex-1">
        {OPAQUE_COLOR_TOKENS.includes(token) ? (
          <ColorInput
            label={label}
            onChange={(next) => setOverride(scheme, token, next)}
            value={value}
          />
        ) : (
          <Input
            label={label}
            onChange={(event) => {
              if (event.target.value.trim()) {
                setOverride(scheme, token, event.target.value);
              }
            }}
            value={value}
          />
        )}
      </div>
      <Button
        aria-label={`Remove override ${label}`}
        onClick={() => setOverride(scheme, token, undefined)}
        size="sm"
        tone="ghost"
      >
        Remove
      </Button>
    </div>
  );
}

function AddOverride({ theme, setOverride }: { theme: GeneratedTheme; setOverride: SetOverride }) {
  const [scheme, setScheme] = useState<Scheme>('light');
  const [token, setToken] = useState<ThemeToken>('navbar-bg');
  return (
    <div className="flex flex-col gap-2">
      <Select
        label="Scheme"
        onChange={(event) => setScheme(event.target.value === 'dark' ? 'dark' : 'light')}
        value={scheme}
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </Select>
      <Select
        label="Token"
        onChange={(event) =>
          setToken(THEME_TOKENS.find((name) => name === event.target.value) ?? 'navbar-bg')
        }
        value={token}
      >
        {THEME_TOKENS.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </Select>
      <Button
        onClick={() => setOverride(scheme, token, theme[scheme][token] ?? '0')}
        size="sm"
        variant="outline"
      >
        Add override
      </Button>
    </div>
  );
}

export interface ThemeOverridesProps {
  config: ThemeConfig;
  theme: GeneratedTheme;
  setOverride: SetOverride;
}

/** Lists the config's overrides with an editor that fits each token, and adds new ones. */
export default function ThemeOverrides({ config, theme, setOverride }: ThemeOverridesProps) {
  const overrides = listOverrides(config);
  return (
    <Disclosure summary={`Overrides (${overrides.length})`}>
      <div className="flex flex-col gap-4 pt-2">
        <Paragraph className="text-sm" tone="muted">
          An override replaces one derived token exactly, without contrast adjustment.
        </Paragraph>
        {overrides.map((override) => (
          <OverrideRow
            {...override}
            key={`${override.scheme}-${override.token}`}
            setOverride={setOverride}
          />
        ))}
        <AddOverride setOverride={setOverride} theme={theme} />
      </div>
    </Disclosure>
  );
}
