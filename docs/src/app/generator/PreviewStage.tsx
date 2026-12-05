import { SegmentedControl, Switch } from '@ksojecki/purpose-ui/forms';
import {
  isOneOf,
  THEME_STYLES,
  type GeneratedTheme,
  type ThemeConfigInput,
  type ThemeTokens,
} from '@ksojecki/purpose-ui/theme-generator';
import { useSyncExternalStore, type ReactNode } from 'react';
import { BudgetScreen } from './BudgetScreen';
import { previewStyle } from './generatorConfig';
import { ShowRolesContext } from './RoleLabel';
import { TokensScreen } from './TokensScreen';
import { WorkspaceScreen } from './WorkspaceScreen';

export type PreviewView = 'light' | 'dark' | 'both';
export type PreviewScreen = 'budget' | 'workspace' | 'tokens';

export type ThemeStyle = NonNullable<ThemeConfigInput['style']>;

const THEME_STYLE_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'tactile', label: 'Tactile' },
];

export interface PreviewOptions {
  view: PreviewView;
  screen: PreviewScreen;
  showRoles: boolean;
}

/** Tailwind's `lg`, where the preview has the full screen height beside the controls. */
const WIDE_QUERY = '(min-width: 64rem)';

function subscribeWide(onChange: () => void) {
  const query = matchMedia(WIDE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const useWide = () =>
  useSyncExternalStore(
    subscribeWide,
    () => matchMedia(WIDE_QUERY).matches,
    () => false,
  );

const SCREENS = [
  { value: 'budget', label: 'Budget' },
  { value: 'workspace', label: 'Workspace' },
  { value: 'tokens', label: 'Tokens' },
];

function screenContent(screen: PreviewScreen, scheme: string, tokens: ThemeTokens): ReactNode {
  if (screen === 'workspace') {
    return <WorkspaceScreen scheme={scheme} />;
  }
  if (screen === 'tokens') {
    return <TokensScreen scheme={scheme} tokens={tokens} />;
  }
  return <BudgetScreen scheme={scheme} />;
}

/** One sample screen in one scheme of the theme, applied to this element only. */
function PreviewPane({
  scheme,
  screen,
  tokens,
}: {
  scheme: 'light' | 'dark';
  screen: PreviewScreen;
  tokens: ThemeTokens;
}) {
  const label = scheme === 'light' ? 'Light' : 'Dark';
  return (
    <figure
      aria-label={`${label} preview`}
      className="@container flex min-w-0 flex-col overflow-hidden rounded-box border border-(--hairline) bg-base-100 text-base-content"
      style={previewStyle(tokens, scheme)}
    >
      {screenContent(screen, label, tokens)}
    </figure>
  );
}

/** Theme style, screen, scheme and Show roles switches above the sample screen in the chosen schemes. */
export function PreviewStage({
  onOptionsChange,
  onThemeStyleChange,
  options,
  theme,
  themeStyle,
}: {
  onOptionsChange: (options: PreviewOptions) => void;
  onThemeStyleChange: (style: ThemeStyle) => void;
  options: PreviewOptions;
  theme: GeneratedTheme;
  themeStyle: ThemeStyle;
}) {
  const wide = useWide();
  const shown = !wide && options.view === 'both' ? 'light' : options.view;
  const schemes = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    ...(wide ? [{ value: 'both', label: 'Both' }] : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SegmentedControl
          label="Theme style"
          onChange={(next) => {
            if (isOneOf(THEME_STYLES, next)) {
              onThemeStyleChange(next);
            }
          }}
          options={THEME_STYLE_OPTIONS}
          size="sm"
          value={themeStyle}
        />
        <SegmentedControl
          label="Preview screen"
          onChange={(next) => onOptionsChange({ ...options, screen: next as PreviewScreen })}
          options={SCREENS}
          size="sm"
          value={options.screen}
        />
        <SegmentedControl
          label="Preview scheme"
          onChange={(next) => onOptionsChange({ ...options, view: next as PreviewView })}
          options={schemes}
          size="sm"
          value={shown}
        />
        <Switch
          checked={options.showRoles}
          label="Show roles"
          onChange={(event) => onOptionsChange({ ...options, showRoles: event.target.checked })}
        />
      </div>
      <ShowRolesContext value={options.showRoles}>
        <div className="grid gap-4">
          {shown !== 'dark' && (
            <PreviewPane scheme="light" screen={options.screen} tokens={theme.light} />
          )}
          {shown !== 'light' && (
            <PreviewPane scheme="dark" screen={options.screen} tokens={theme.dark} />
          )}
        </div>
      </ShowRolesContext>
    </div>
  );
}
