#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCli } from '../internal/theme-generator/cli';

// Built to dist/theme-generator/cli.js, two levels below the package root.
const packageJson = resolve(dirname(fileURLToPath(import.meta.url)), '../../package.json');
const { version } = JSON.parse(readFileSync(packageJson, 'utf8')) as { version: string };

process.exitCode = await runCli(process.argv.slice(2), version, {
  cwd: process.cwd(),
  stdout: (line) => process.stdout.write(`${line}\n`),
  stderr: (line) => process.stderr.write(`${line}\n`),
});
