// Writes src/generated/props.json from the installed @ksojecki/purpose-ui declarations.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { readComponentProps } from './propsDocs.mts';

const output = resolve(import.meta.dirname, '../src/generated/props.json');
const docs = readComponentProps();
mkdirSync(resolve(output, '..'), { recursive: true });
writeFileSync(output, `${JSON.stringify(docs, null, 2)}\n`);
process.stdout.write(
  `Wrote props for ${String(Object.keys(docs).length)} components to src/generated/props.json` +
    '\n',
);
