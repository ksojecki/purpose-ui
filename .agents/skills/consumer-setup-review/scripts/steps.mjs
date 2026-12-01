#!/usr/bin/env node
// Lists, in reading order, every instruction a new consumer must follow in the setup guides:
// each fenced code block plus the sentence that introduces it. Paste the output into the review
// and follow it literally in a fresh app.
// Usage: node .agents/skills/consumer-setup-review/scripts/steps.mjs [guide.mdx ...]
import { readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../../../..');
const guides = process.argv.slice(2).length
  ? process.argv.slice(2).map((file) => resolve(file))
  : ['getting-started', 'theming'].map((id) => join(root, `docs/src/content/guides/${id}.mdx`));

let step = 0;
for (const file of guides) {
  const text = readFileSync(file, 'utf8').replace(/^---[\s\S]*?---\n/, '');
  console.log(`\n## ${relative(root, file)}\n`);
  let heading = '';
  let sentence = '';
  let fence = null;
  for (const line of text.split('\n')) {
    if (fence) {
      if (line.startsWith('```')) {
        console.log(`${fence.join('\n')}\n   \`\`\``);
        fence = null;
      } else {
        fence.push(`   ${line}`);
      }
    } else if (line.startsWith('```')) {
      step += 1;
      console.log(`${step}. [${heading}] ${sentence}`.trim());
      fence = [`   ${line}`];
      sentence = '';
    } else if (/^#{2,3} /.test(line)) {
      heading = line.replace(/^#+ /, '');
      sentence = '';
    } else if (line.trim() && !line.startsWith('|') && !line.startsWith('<')) {
      sentence = line
        .trim()
        .split(/(?<=\.)\s/)
        .at(-1);
    }
  }
}
console.log(`\n${step} code steps in total.`);
