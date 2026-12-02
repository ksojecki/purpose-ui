#!/usr/bin/env node
// Lists, in reading order, every instruction a new consumer must follow in the setup guides:
// each fenced code block plus the sentence that introduces it. Paste the output into the review
// and follow it literally in a fresh app.
// Usage: node .agents/skills/consumer-setup-review/scripts/steps.mjs [guide.mdx ...]
import { readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../../../..');

function extractSteps(markdown) {
  const body = markdown.replace(/^---[\s\S]*?---\n/, '');
  const steps = [];
  let heading = '';
  let sentence = '';
  let fence = null;

  for (const line of body.split('\n')) {
    if (fence && line.startsWith('```')) {
      steps.push({ heading, sentence, code: `${fence.join('\n')}\n   \`\`\`` });
      fence = null;
      sentence = '';
    } else if (fence) {
      fence.push(`   ${line}`);
    } else if (line.startsWith('```')) {
      fence = [`   ${line}`];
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
  return steps;
}

function main() {
  const cliArgs = process.argv.slice(2);
  const guides =
    cliArgs.length > 0
      ? cliArgs.map((file) => resolve(file))
      : ['getting-started', 'theming'].map((id) => join(ROOT, `docs/src/content/guides/${id}.mdx`));

  let stepCount = 0;
  for (const file of guides) {
    console.log(`\n## ${relative(ROOT, file)}\n`);
    for (const item of extractSteps(readFileSync(file, 'utf8'))) {
      stepCount += 1;
      console.log(`${stepCount}. [${item.heading}] ${item.sentence}`.trim());
      console.log(item.code);
    }
  }
  console.log(`\n${stepCount} code steps in total.`);
}

main();
