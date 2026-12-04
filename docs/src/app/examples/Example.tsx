import { Divider } from '@ksojecki/purpose-ui/layout';
import type { ComponentType, MouseEvent } from 'react';
import { CodeBlock } from '../code/CodeBlock';

interface HighlightedSource {
  html: string;
  source: string;
}

const previews = import.meta.glob<{ default: ComponentType }>('../../examples/**/*.tsx', {
  eager: true,
});
const sources = import.meta.glob<HighlightedSource>('../../examples/**/*.tsx', {
  eager: true,
  query: '?highlighted',
});

/** Links inside a preview show their styles only; following them would leave the docs page. Download links and links to an anchor on the same page stay live. */
function stayOnPage(event: MouseEvent) {
  if (
    event.target instanceof Element &&
    event.target.closest('a:not([download], [href^="#"])') !== null
  ) {
    event.preventDefault();
  }
}

/** Live preview of `src/examples/<name>.tsx` with its highlighted source below a divider. */
export function Example({ name }: { name: string }) {
  const Preview = previews[`../../examples/${name}.tsx`]?.default;
  const code = sources[`../../examples/${name}.tsx`];
  if (Preview === undefined || code === undefined) {
    throw new Error(`Missing example src/examples/${name}.tsx`);
  }

  return (
    <figure className="flex flex-col gap-4">
      <div className="pt-2" data-example-preview onClickCapture={stayOnPage}>
        <Preview />
      </div>
      <Divider className="my-0" />
      <CodeBlock html={code.html} language="tsx" source={code.source} />
    </figure>
  );
}
