/// <reference types='vitest' />
import { defineConfig } from 'vite';
import mdx from '@mdx-js/rollup';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import rehypeSlug from 'rehype-slug';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import { changelogSource } from './vite/changelog.ts';
import { highlightedSource } from './vite/highlightedSource.ts';
import { importSnippets } from './vite/importSnippets.ts';
import { rehypeCodeBlocks } from './vite/rehypeCodeBlocks.ts';
import { remarkExportHeadings } from './vite/remarkExportHeadings.ts';
import { remarkProseSections } from './vite/remarkProseSections.ts';
import { searchIndexSource } from './vite/searchIndex.ts';

export default defineConfig(({ command }) => ({
  base: process.env.UI_DOCS_BASE ?? '/',
  define: {
    'process.env.NODE_ENV': JSON.stringify(
      command === 'build' ? 'production' : (process.env.NODE_ENV ?? 'development'),
    ),
  },
  plugins: [
    changelogSource(import.meta.dirname + '/..'),
    searchIndexSource(import.meta.dirname + '/src/content'),
    {
      enforce: 'pre',
      ...mdx({
        providerImportSource: '@mdx-js/react',
        remarkPlugins: [
          remarkFrontmatter,
          remarkMdxFrontmatter,
          remarkGfm,
          remarkExportHeadings,
          remarkProseSections,
        ],
        rehypePlugins: [rehypeSlug, rehypeCodeBlocks],
      }),
    },
    highlightedSource(),
    importSnippets(import.meta.dirname + '/src/content'),
    react({ include: /\.(mdx|tsx?)$/ }),
    tailwindcss(),
  ],
  resolve: { dedupe: ['react', 'react-dom', 'react-router'] },
  server: { port: 4600, host: 'localhost' },
  preview: { port: 4600, host: 'localhost' },
  build: { emptyOutDir: true, sourcemap: false },
  test: {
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
    include: ['src/**/*.{spec,test}.{ts,tsx}', 'vite/**/*.spec.ts', 'scripts/**/*.spec.mts'],
  },
}));
