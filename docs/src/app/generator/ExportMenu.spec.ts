import { buildCommand, stylesheetImports } from './ExportMenu';

describe('ExportMenu snippets', () => {
  it('keeps the shell command free of stylesheet lines', () => {
    const command = buildCommand('acme');

    expect(command).toBe('npx purpose-ui-theme build acme.json -o src/acme.theme.css');
    expect(command).not.toContain('@import');
  });

  it('keeps the stylesheet imports free of shell commands', () => {
    const imports = stylesheetImports('acme');

    expect(imports).toContain("@import './acme.theme.css';");
    expect(imports).toContain("@import '@ksojecki/purpose-ui/theme.css';");
    expect(imports).not.toContain('styles/generic.css');
    expect(imports).not.toContain('npx');
  });
});
