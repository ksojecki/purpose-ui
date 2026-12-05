// Applies the stored palette and scheme before first paint. Keep the keys and shape in sync with src/app/theme/themeChoice.ts.
// Runs after purpose-ui-theme-init.js, which installs the custom theme's CSS when its entry is valid.
try {
  const choice = JSON.parse(localStorage.getItem('ui-docs-theme') ?? 'null');
  const palettes = ['generic', 'budget', 'traffic', 'roadsign'];
  const custom =
    choice?.palette === 'custom' && document.__purposeUiThemeSheet
      ? JSON.parse(localStorage.getItem('ui-docs-custom-theme') ?? 'null')?.config?.name
      : undefined;
  const palette =
    typeof custom === 'string'
      ? custom
      : palettes.includes(choice?.palette)
        ? choice.palette
        : 'generic';
  const scheme =
    choice?.scheme === 'dark' || choice?.scheme === 'light'
      ? choice.scheme
      : matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
  document.documentElement.dataset.theme = scheme === 'dark' ? `${palette}-dark` : palette;
  if (choice?.style === 'tactile') {
    document.documentElement.dataset.style = 'tactile';
  }
} catch {
  // Storage can be blocked; the light generic theme stays.
}
