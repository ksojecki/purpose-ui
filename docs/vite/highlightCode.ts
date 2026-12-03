import { codeToHtml } from 'shiki';

/** Highlights `source` with both docs themes as CSS variables; `styles.css` picks one from the scheme. */
export function highlightCode(source: string, language: string) {
  return codeToHtml(source, {
    lang: language,
    themes: { light: 'github-light', dark: 'github-dark' },
    defaultColor: false,
  });
}
