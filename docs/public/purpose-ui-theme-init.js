/*
 * Applies a theme stored by `storeTheme` from @ksojecki/purpose-ui/theming before first paint.
 * Load it as a blocking file, not inline, so it works under a strict CSP:
 *   <script src="/theme-init.js" data-storage-key="app-theme" data-apply-theme></script>
 * Without `data-apply-theme` it installs the CSS and leaves `data-theme` to the app.
 */
(function () {
  const builtInNames = ['generic', 'ocean', 'forest', 'ember'];

  function isValidEntry(entry, name) {
    return (
      Boolean(entry) &&
      entry.version === 1 &&
      typeof entry.css === 'string' &&
      typeof name === 'string' &&
      /^[a-z][a-z0-9-]*$/.test(name) &&
      !builtInNames.includes(name)
    );
  }

  function isDarkScheme(scheme) {
    return (
      scheme === 'dark' ||
      (scheme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
    );
  }

  function applyStoredTheme(script, key) {
    const entry = JSON.parse(localStorage.getItem(key));
    const name = entry && entry.config && entry.config.name;
    if (!isValidEntry(entry, name)) {
      return;
    }

    const sheet = new CSSStyleSheet();
    sheet.replaceSync(entry.css);
    document.purposeUiThemeSheet = sheet;
    document.adoptedStyleSheets = document.adoptedStyleSheets.concat([sheet]);
    if ('applyTheme' in script.dataset) {
      const dark = isDarkScheme(entry.scheme);
      document.documentElement.setAttribute('data-theme', dark ? name + '-dark' : name);
    }
  }

  const script = document.currentScript;
  const key = script && script.dataset.storageKey;
  if (!key) {
    return;
  }

  try {
    applyStoredTheme(script, key);
  } catch {
    // Unreadable storage or a corrupt entry: keep the app's default theme.
  }
})();
