import { IconButton } from '@ksojecki/purpose-ui/actions';
import { Toast, ToastRegion } from '@ksojecki/purpose-ui/feedback';
import { TbCopy } from '@ksojecki/purpose-ui/icons';
import { useEffect, useState } from 'react';

type CopyState = 'idle' | 'copied' | 'failed';

const SHELL_LANGUAGES = new Set(['sh', 'bash', 'shell', 'zsh']);

export interface CodeBlockProps {
  /** Highlighted markup from Shiki. Without it the source shows as plain text. */
  html?: string;
  /** The code as written; this is what the copy button puts on the clipboard. */
  source: string;
  /** Shiki language id. Shell languages get a "Terminal" label. */
  language?: string;
}

/** The one code block of the docs: scrolls sideways, copies its source and marks shell commands. */
export function CodeBlock({ html, source, language = 'text' }: CodeBlockProps) {
  const [copy, setCopy] = useState<CopyState>('idle');
  const isShell = SHELL_LANGUAGES.has(language);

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

  async function copySource() {
    try {
      await navigator.clipboard.writeText(source);
      setCopy('copied');
    } catch {
      setCopy('failed');
    }
  }

  return (
    <div className="relative" data-code-language={language}>
      {isShell ? (
        <span className="absolute top-2 left-4 text-xs font-medium opacity-60">Terminal</span>
      ) : null}
      <div className="absolute top-2 right-2" data-print="hide">
        {/* Solid chip: long lines scroll underneath the button instead of running through the icon. */}
        <IconButton
          className="border border-(--hairline) bg-base-100 shadow-sm"
          icon={<TbCopy />}
          label="Copy code"
          onClick={() => void copySource()}
          size="sm"
        />
      </div>
      {html === undefined ? (
        <div className="docs-code overflow-x-auto text-sm" data-shell={isShell} tabIndex={0}>
          <pre>
            <code>{source}</code>
          </pre>
        </div>
      ) : (
        <div
          className="docs-code overflow-x-auto text-sm"
          data-shell={isShell}
          dangerouslySetInnerHTML={{ __html: html }}
          tabIndex={0}
        />
      )}
      <ToastRegion>
        {copy === 'idle' ? null : (
          <Toast purpose={copy === 'copied' ? 'success' : 'error'}>
            {copy === 'copied' ? 'Code copied' : 'Copying failed'}
          </Toast>
        )}
      </ToastRegion>
    </div>
  );
}
