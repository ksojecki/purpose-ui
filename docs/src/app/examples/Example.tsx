import { IconButton } from '@ksojecki/purpose-ui/actions';
import { Toast, ToastRegion } from '@ksojecki/purpose-ui/feedback';
import { TbCopy } from '@ksojecki/purpose-ui/icons';
import { Divider } from '@ksojecki/purpose-ui/layout';
import { useEffect, useState, type ComponentType, type MouseEvent } from 'react';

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

type CopyState = 'idle' | 'copied' | 'failed';

/** Links inside a preview show their styles only; following them would leave the docs page. */
function stayOnPage(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest('a') !== null) {
    event.preventDefault();
  }
}

/** Live preview of `src/examples/<name>.tsx` with its highlighted source below a divider. */
export function Example({ name }: { name: string }) {
  const Preview = previews[`../../examples/${name}.tsx`]?.default;
  const code = sources[`../../examples/${name}.tsx`];
  const [copy, setCopy] = useState<CopyState>('idle');

  useEffect(() => {
    if (copy === 'idle') {
      return undefined;
    }
    const timer = setTimeout(() => {
      setCopy('idle');
    }, 2000);
    return () => {
      clearTimeout(timer);
    };
  }, [copy]);

  if (Preview === undefined || code === undefined) {
    throw new Error(`Missing example src/examples/${name}.tsx`);
  }

  async function copySource(source: string) {
    try {
      await navigator.clipboard.writeText(source);
      setCopy('copied');
    } catch {
      setCopy('failed');
    }
  }

  return (
    <figure className="flex flex-col py-2">
      <div className="py-4" data-example-preview onClickCapture={stayOnPage}>
        <Preview />
      </div>
      <Divider className="my-2" />
      <div className="relative">
        <div className="absolute top-2 right-2">
          <IconButton
            icon={<TbCopy />}
            label="Copy code"
            onClick={() => void copySource(code.source)}
            size="sm"
          />
        </div>
        <div
          className="docs-code overflow-x-auto text-sm"
          dangerouslySetInnerHTML={{ __html: code.html }}
          tabIndex={0}
        />
      </div>
      {copy === 'idle' ? null : (
        <ToastRegion>
          <Toast purpose={copy === 'copied' ? 'success' : 'error'}>
            {copy === 'copied' ? 'Code copied' : 'Copying failed'}
          </Toast>
        </ToastRegion>
      )}
    </figure>
  );
}
