// Applies the stored palette and scheme before first paint. Keep the key and shape in sync with src/app/theme/themeChoice.ts.
try {
  const choice = JSON.parse(localStorage.getItem('ui-docs-theme') ?? 'null');
  const palettes = ['generic', 'budget', 'traffic', 'roadsign'];
  const palette = palettes.includes(choice?.palette) ? choice.palette : 'generic';
  const scheme =
    choice?.scheme === 'dark' || choice?.scheme === 'light'
      ? choice.scheme
      : matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
  document.documentElement.dataset.theme = scheme === 'dark' ? `${palette}-dark` : palette;
} catch {
  // Storage can be blocked; the light generic theme stays.
}
