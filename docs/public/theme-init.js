// Applies the stored palette and scheme before first paint. Keep the keys and shape in sync with src/app/theme/themeChoice.ts.
// Runs after purpose-ui-theme-init.js, which installs the custom theme's CSS when its entry is valid.
(function () {
  const palettes = ['generic', 'ocean', 'forest', 'ember'];

  function readCustomName(choice) {
    if (choice?.palette !== 'custom' || !document.purposeUiThemeSheet) {
      return undefined;
    }

    return JSON.parse(localStorage.getItem('ui-docs-custom-theme') ?? 'null')?.config?.name;
  }

  function resolvePalette(choice) {
    const custom = readCustomName(choice);
    if (typeof custom === 'string') {
      return custom;
    }

    if (palettes.includes(choice?.palette)) {
      return choice.palette;
    }

    return 'generic';
  }

  function resolveScheme(choice) {
    if (choice?.scheme === 'dark' || choice?.scheme === 'light') {
      return choice.scheme;
    }

    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  try {
    const choice = JSON.parse(localStorage.getItem('ui-docs-theme') ?? 'null');
    const palette = resolvePalette(choice);
    const scheme = resolveScheme(choice);
    document.documentElement.dataset.theme = scheme === 'dark' ? `${palette}-dark` : palette;
    if (choice?.style === 'tactile') {
      document.documentElement.dataset.style = 'tactile';
    }
  } catch {
    // Storage can be blocked; the light generic theme stays.
  }
})();
