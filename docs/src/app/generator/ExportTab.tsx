import type { ThemeConfigInput } from '@ksojecki/purpose-ui/theme-generator';
import { Paragraph } from '@ksojecki/purpose-ui/typography';
import { DocsLink } from '../mdx/DocsLink';
import { ExportActions, SiteActions } from './GeneratorActions';

/** Site use, downloads, the share link and how to use the theme in an app. */
export function ExportTab({
  config,
  css,
  onLoad,
}: {
  config: ThemeConfigInput;
  css: string | undefined;
  onLoad: (config: ThemeConfigInput) => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <SiteActions config={config} valid={css !== undefined} />
      <ExportActions config={config} css={css} onLoad={onLoad} />
      <section className="flex flex-col gap-2">
        <h3 className="font-semibold">Use it in an app</h3>
        <Paragraph>
          Download the JSON and build the CSS with the CLI, as shown above, or store the config at
          runtime with <code>@ksojecki/purpose-ui/theming</code> (see{' '}
          <DocsLink href="/theming/#runtime-themes">Theming</DocsLink>).
        </Paragraph>
      </section>
    </div>
  );
}
