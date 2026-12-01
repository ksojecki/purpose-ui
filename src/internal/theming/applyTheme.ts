import type { GeneratedTheme } from '../theme-generator/derive';
import { themeStyleText } from './styleText';
import type { StoredTheme } from './storedTheme';

/** Palettes shipped in `themes/*.css`; a runtime theme cannot take their names. */
export const BUILT_IN_PALETTES = ['generic', 'budget', 'traffic', 'roadsign'] as const;

/** Property on `document` that holds the runtime theme sheet; `theme-init.js` uses the same one. */
export const THEME_SHEET_PROPERTY = '__purposeUiThemeSheet';

export interface ApplyThemeOptions {
  /** @default globalThis.document */
  document?: Document;
}

type SheetHost = Document & { [THEME_SHEET_PROPERTY]?: CSSStyleSheet };

function nameOf(theme: GeneratedTheme | StoredTheme) {
  return 'css' in theme ? theme.config.name : theme.name;
}

/**
 * Puts a generated or stored theme in one stylesheet per document, replacing the previous one. Set
 * `data-theme="<name>"` or `"<name>-dark"` on any element to use it.
 *
 * @example
 * ```ts
 * applyTheme(generateTheme(parseThemeConfig(config)));
 * document.documentElement.dataset.theme = 'mine';
 * ```
 */
export function applyTheme(
  theme: GeneratedTheme | StoredTheme,
  { document: doc = document }: ApplyThemeOptions = {},
) {
  const name = nameOf(theme);
  if ((BUILT_IN_PALETTES as readonly string[]).includes(name)) {
    throw new Error(`"${name}" is a built-in palette; give the custom theme another name.`);
  }
  const css = 'css' in theme ? theme.css : themeStyleText(theme);
  const host = doc as SheetHost;
  const view = doc.defaultView ?? globalThis;
  const sheet = host[THEME_SHEET_PROPERTY] ?? new view.CSSStyleSheet();
  sheet.replaceSync(css);
  host[THEME_SHEET_PROPERTY] = sheet;
  if (!doc.adoptedStyleSheets.includes(sheet)) {
    doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
  }
}

/** Takes the runtime theme sheet out of the document. */
export function removeTheme({ document: doc = document }: ApplyThemeOptions = {}) {
  const host = doc as SheetHost;
  const sheet = host[THEME_SHEET_PROPERTY];
  if (sheet) {
    doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((adopted) => adopted !== sheet);
    delete host[THEME_SHEET_PROPERTY];
  }
}
