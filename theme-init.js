/*
 * Applies a theme stored by `storeTheme` from @ksojecki/purpose-ui/theming before first paint.
 * Load it as a blocking file, not inline, so it works under a strict CSP:
 *   <script src="/theme-init.js" data-storage-key="app-theme" data-apply-theme></script>
 * Without `data-apply-theme` it installs the CSS and leaves `data-theme` to the app.
 */
(function () {
  var script = document.currentScript;
  var key = script && script.dataset.storageKey;
  if (!key) {
    return;
  }
  try {
    var entry = JSON.parse(localStorage.getItem(key));
    var name = entry && entry.config && entry.config.name;
    var builtIn = ['generic', 'budget', 'traffic', 'roadsign'];
    if (
      !entry ||
      entry.version !== 1 ||
      typeof entry.css !== 'string' ||
      typeof name !== 'string' ||
      !/^[a-z][a-z0-9-]*$/.test(name) ||
      builtIn.indexOf(name) !== -1
    ) {
      return;
    }
    var sheet = new CSSStyleSheet();
    sheet.replaceSync(entry.css);
    document.__purposeUiThemeSheet = sheet;
    document.adoptedStyleSheets = document.adoptedStyleSheets.concat([sheet]);
    if ('applyTheme' in script.dataset) {
      var dark =
        entry.scheme === 'dark' ||
        (entry.scheme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.setAttribute('data-theme', dark ? name + '-dark' : name);
    }
  } catch (error) {
    // Unreadable storage or a corrupt entry: keep the app's default theme.
  }
})();
