// Report writers for docs-site-audit.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function pageKey(base, url) {
  const path = new URL(url).pathname.slice(base.pathname.length).replace(/\/$/, '');
  return path === '' ? 'index' : path.replaceAll('/', '_');
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

function formatResultRow(base, result) {
  const overflowWidth = result.scrollWidth > result.width ? result.scrollWidth : '';
  const contrastSummary = result.contrast
    .map((item) => `${item.ratio}:1 ${item.example}`)
    .slice(0, 2)
    .join('<br>');
  const errorCount = result.consoleErrors.length > 0 ? result.consoleErrors.length : '';
  return `| ${pageKey(base, result.url)} | ${result.palette}-${result.scheme} | ${result.width} | ${overflowWidth} | ${result.overflow[0] ?? ''} | ${contrastSummary} | ${errorCount} |`;
}

function collectSmallTextExamples(results) {
  const examples = new Map();
  for (const result of results) {
    for (const item of result.smallText) {
      examples.set(item.size, item.example);
    }
  }
  return examples;
}

function renderContactSheetCell(result) {
  if (!result.shot) {
    return '';
  }
  const thumbWidth = result.width < 768 ? 120 : 240;
  return `<figure><a href="${result.shot}"><img loading="lazy" src="${result.shot}" width="${thumbWidth}"></a><figcaption>${result.palette}-${result.scheme} ${result.width}</figcaption></figure>`;
}

export function writeAuditReports({ outDir, base, urls, config, brokenLinks, results }) {
  writeFileSync(
    join(outDir, 'report.json'),
    `${JSON.stringify({ base: base.href, brokenLinks, results }, null, 2)}\n`,
  );

  const issueRows = results
    .filter(
      (result) =>
        result.scrollWidth > result.width ||
        result.contrast.length > 0 ||
        result.consoleErrors.length > 0,
    )
    .map((result) => formatResultRow(base, result));

  const smallText = collectSmallTextExamples(results);
  const brokenLines =
    brokenLinks.length > 0 ? brokenLinks.map((link) => `- ${link.status} ${link.url}`) : ['None.'];

  writeFileSync(
    join(outDir, 'summary.md'),
    [
      `# Docs site audit: ${base.href}`,
      '',
      `${urls.length} pages × ${config.palettes.length} palettes × ${config.schemes.length} schemes × widths ${config.widths.join(', ')}.`,
      '',
      '## Broken links',
      '',
      ...brokenLines,
      '',
      '## Pages with overflow, contrast failures or console errors',
      '',
      '| Page | Theme | Width | Scroll width | First overflowing element | Contrast failures | Console errors |',
      '| --- | --- | --- | --- | --- | --- | --- |',
      ...issueRows,
      '',
      '## Text below 13px',
      '',
      ...[...smallText.entries()].map(([size, example]) => `- ${size}: ${example}`),
      '',
    ].join('\n'),
  );

  const sections = urls
    .map((url) => {
      const cells = results
        .filter((result) => result.url === url)
        .map(renderContactSheetCell)
        .join('');
      return `<section><h2>${escapeHtml(pageKey(base, url))}</h2><div>${cells}</div></section>`;
    })
    .join('\n');

  writeFileSync(
    join(outDir, 'index.html'),
    `<!doctype html><meta charset="utf-8"><title>Docs site audit</title><style>body{font:14px system-ui;margin:24px}section div{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}figure{margin:0}img{border:1px solid #ccc;display:block;object-fit:cover;object-position:top;height:320px}figcaption{font-size:12px}</style><h1>Docs site audit</h1>${sections}`,
  );
}
