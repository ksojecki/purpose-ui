import { Input, SegmentedControl } from '@ksojecki/purpose-ui/forms';
import type { ContrastPair, ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { ContrastStatus } from './ContrastDialog';
import { ExportMenu, ShareButton, UseOnSiteCheckbox } from './ExportMenu';

/** Name, contrast target and status, and the site, Share and Export actions above the rail and preview. */
export function GeneratorToolbar({
  config,
  css,
  nameError,
  onChange,
  report,
}: {
  config: ThemeConfigInput;
  css: string | undefined;
  nameError: string | undefined;
  onChange: (config: ThemeConfigInput) => void;
  report: ContrastPair[] | undefined;
}) {
  const target = config.contrast ?? 'AA';
  return (
    // The name field's fieldset pads its bottom; dropping it lines the field up with the buttons.
    <div className="flex flex-wrap items-end gap-3 border-b border-(--paper-border) pb-3 [&>.fieldset]:pb-0">
      <Input
        className="w-48"
        controlSize="sm"
        error={nameError}
        label="Theme name"
        onChange={(event) => onChange({ ...config, name: event.target.value })}
        value={config.name}
      />
      <SegmentedControl
        label="WCAG contrast target"
        onChange={(next) => onChange({ ...config, contrast: next === 'AAA' ? 'AAA' : 'AA' })}
        options={[
          { value: 'AA', label: 'AA · 4.5:1' },
          { value: 'AAA', label: 'AAA · 7:1' },
        ]}
        size="sm"
        value={target}
      />
      {report && <ContrastStatus report={report} target={target} />}
      <div className="flex flex-wrap items-center gap-2 sm:ms-auto">
        <UseOnSiteCheckbox config={config} valid={css !== undefined} />
        <ShareButton config={config} valid={css !== undefined} />
        <ExportMenu config={config} css={css} onLoad={onChange} />
      </div>
    </div>
  );
}
