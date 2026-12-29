/// <reference types='vitest' />
import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';

const { version } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as {
  version: string;
};

export default defineConfig(() => ({
  root: import.meta.dirname,
  plugins: [react()],
  define: { PURPOSE_UI_PACKAGE_VERSION: JSON.stringify(version) },
  // Configuration for building your library.
  // See: https://vite.dev/guide/build.html#library-mode
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    lib: {
      entry: Object.fromEntries(
        [
          'actions',
          'charts',
          'data',
          'feedback',
          'forms',
          'icons',
          'layout',
          'navigation',
          'overlays',
          'provider',
          'react-router',
          'tabler-icons',
          'typography',
          'theme-generator',
          'theming',
        ]
          .map((folder) => [`${folder}/index`, `src/${folder}/index.ts`])
          .concat([
            ['theme-generator/cli', 'src/theme-generator/cli.ts'],
            ['agent-skills/cli', 'src/agent-skills/cli.ts'],
          ]),
      ),
      fileName: (_format: string, name: string) => `${name}.js`,
      formats: ['es' as const],
    },
    rolldownOptions: {
      output: {
        // One output file per source module, so a consumer's bundler drops the modules it does not
        // import. Without it, shared chunks pull in all of react-icons and culori.
        preserveModules: true,
        preserveModulesRoot: 'src',
      },
      // External packages that should not be bundled into your library.
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'culori',
        /^node:/,
        /^react-icons(\/|$)/,
        /^react-router(\/|$)/,
        /^recharts(\/|$)/,
      ],
    },
  },
  test: {
    name: '@ksojecki/purpose-ui',
    watch: false,
    fsModuleCachePath: 'node_modules/.vitest-cache',
    globals: true,
    environment: 'jsdom',
    pool: 'vmThreads',
    setupFiles: ['./src/test-setup.ts'],
    reporters: [
      'default',
      ...(process.env.CI
        ? ['github-actions', ['junit', { outputFile: './test-output/vitest/junit.xml' }]]
        : []),
    ],
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
  },
}));
