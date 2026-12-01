import { existsSync, realpathSync } from 'node:fs';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { ThemeConfigError, defaultThemeConfig, parseThemeConfig } from './config';
import { themeCss } from './css';
import { generateTheme, type ContrastPair } from './derive';

export const EXIT = { ok: 0, contrast: 1, invalid: 2, stale: 3 } as const;

export interface CliIo {
  cwd: string;
  stdout: (line: string) => void;
  stderr: (line: string) => void;
}

const USAGE = `Usage:
  purpose-ui-theme init [file]                        Write a starter config (default purpose-ui.theme.json)
  purpose-ui-theme build <config> -o <file.css>       Write the theme CSS
      --allow-contrast-failures                       Write even when a required pair fails
  purpose-ui-theme check <config> -o <file.css>       Fail when the CSS is out of date or a pair fails`;

function describePair(pair: ContrastPair) {
  return `${pair.pass ? 'pass' : 'FAIL'}  ${pair.scheme.padEnd(5)}  ${pair.name}  ${pair.ratio.toFixed(2)}:1 (needs ${pair.threshold}:1)`;
}

function printReport(report: ContrastPair[], io: CliIo) {
  const failures = report.filter((pair) => !pair.pass);
  for (const pair of failures) {
    io.stderr(describePair(pair));
  }
  io.stdout(`${report.length - failures.length} of ${report.length} contrast pairs pass.`);
  return failures.length;
}

async function readJson(configPath: string, io: CliIo): Promise<unknown> {
  let raw: string;
  try {
    raw = await readFile(configPath, 'utf8');
  } catch {
    io.stderr(`Cannot read ${configPath}.`);
    return undefined;
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    io.stderr(`${configPath} is not valid JSON: ${(error as Error).message}`);
    return undefined;
  }
}

async function loadCss(configPath: string, version: string, io: CliIo) {
  const json = await readJson(configPath, io);
  if (json === undefined) {
    return undefined;
  }
  try {
    const theme = generateTheme(parseThemeConfig(json));
    return { theme, css: themeCss(theme, { version }) };
  } catch (error) {
    if (error instanceof ThemeConfigError) {
      io.stderr(`${configPath}: ${error.message}`);
      return undefined;
    }
    throw error;
  }
}

interface BuildArgs {
  command: 'build' | 'check';
  file: string;
  out: string;
  allowContrastFailures: boolean;
}

async function runInit(file: string | undefined, io: CliIo) {
  const name = file ?? 'purpose-ui.theme.json';
  const target = resolve(io.cwd, name);
  if (existsSync(target)) {
    io.stderr(`${target} already exists; not overwriting it.`);
    return EXIT.invalid;
  }
  const code = await writeAtomically(
    target,
    `${JSON.stringify(defaultThemeConfig, null, 2)}\n`,
    io,
  );
  if (code === EXIT.ok) {
    io.stdout(`Build it with: purpose-ui-theme build ${name} -o <file.css>`);
  }
  return code;
}

async function runCheck({ file, out }: BuildArgs, css: string, io: CliIo) {
  const outPath = resolve(io.cwd, out);
  const current = existsSync(outPath) ? await readFile(outPath, 'utf8') : undefined;
  if (current === css) {
    io.stdout(`${out} is up to date.`);
    return EXIT.ok;
  }
  io.stderr(
    `${out} is ${current === undefined ? 'missing' : 'out of date'}; run purpose-ui-theme build ${file} -o ${out}`,
  );
  return EXIT.stale;
}

function real(path: string) {
  return existsSync(path) ? realpathSync(path) : path;
}

async function runBuild(args: BuildArgs, version: string, io: CliIo) {
  if (real(resolve(io.cwd, args.file)) === real(resolve(io.cwd, args.out))) {
    io.stderr('The output file must not be the config file.');
    return EXIT.invalid;
  }
  return buildOrCheck(args, version, io);
}

async function buildOrCheck(args: BuildArgs, version: string, io: CliIo) {
  const result = await loadCss(resolve(io.cwd, args.file), version, io);
  if (!result) {
    return EXIT.invalid;
  }
  const failures = printReport(result.theme.report, io);
  if (args.command === 'check') {
    return failures > 0 ? EXIT.contrast : runCheck(args, result.css, io);
  }
  if (failures > 0 && !args.allowContrastFailures) {
    io.stderr(`Not writing ${args.out}: fix the failing pairs or pass --allow-contrast-failures.`);
    return EXIT.contrast;
  }
  return writeAtomically(resolve(io.cwd, args.out), result.css, io);
}

async function writeAtomically(path: string, text: string, io: CliIo) {
  const temporary = `${path}.${process.pid}.tmp`;
  try {
    await writeFile(temporary, text);
    await rename(temporary, path);
  } catch (error) {
    io.stderr(`Cannot write ${path}: ${(error as Error).message}`);
    return EXIT.invalid;
  }
  io.stdout(`Wrote ${path}.`);
  return EXIT.ok;
}

function parseCli(args: string[]) {
  try {
    return parseArgs({
      args,
      allowPositionals: true,
      options: {
        out: { type: 'string', short: 'o' },
        'allow-contrast-failures': { type: 'boolean' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (error) {
    return (error as Error).message;
  }
}

function dispatch(
  { positionals, values }: Exclude<ReturnType<typeof parseCli>, string>,
  version: string,
  io: CliIo,
) {
  const [command, file] = positionals;
  if (values.help) {
    io.stdout(USAGE);
    return EXIT.ok;
  }
  if (command === 'init' && positionals.length <= 2) {
    return runInit(file, io);
  }
  const isBuild = command === 'build' || command === 'check';
  if (isBuild && file && positionals.length === 2 && values.out) {
    const allowContrastFailures = values['allow-contrast-failures'] ?? false;
    return runBuild({ command, file, out: values.out, allowContrastFailures }, version, io);
  }
  io.stderr(USAGE);
  return EXIT.invalid;
}

/**
 * Runs `purpose-ui-theme` with the arguments after the executable name and returns the exit code:
 * 0 success, 1 contrast failure, 2 invalid config or usage, 3 stale output.
 */
export async function runCli(args: string[], version: string, io: CliIo): Promise<number> {
  const parsed = parseCli(args);
  if (typeof parsed === 'string') {
    io.stderr(`${parsed}\n\n${USAGE}`);
    return EXIT.invalid;
  }
  return dispatch(parsed, version, io);
}
