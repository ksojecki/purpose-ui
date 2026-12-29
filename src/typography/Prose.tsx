import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/classNames';

export interface ProseProps {
  children: ReactNode;
  className?: string;
}

/**
 * Long-form reading column: caps the line length at about 65 characters and sets rhythm for the headings, paragraphs and lists inside.
 *
 * @example
 * ```tsx
 * <Prose>
 *   <h2>Terms</h2>
 *   <p>By using the service you agree to these terms.</p>
 * </Prose>
 * ```
 *
 * @intent prose, long text, markdown content
 */
export function Prose({ children, className }: ProseProps) {
  return (
    <div
      className={joinClassNames(
        'flex max-w-prose flex-col gap-4 [&>:first-child]:mt-0',
        '[&_h1]:font-bold [&_h1]:tracking-tight [&_h1]:text-balance',
        '[&_h2]:mt-6 [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-balance',
        '[&_h3]:mt-4 [&_h3]:font-semibold',
        '[&_h4]:mt-3 [&_h4]:font-semibold',
        '[&_li]:leading-7 [&_p]:leading-7 [&_p]:text-pretty',
        '[&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6',
        '[&_a]:link [&_a]:text-primary',
        '[&_blockquote]:border-l-2 [&_blockquote]:border-(--control-border) [&_blockquote]:pl-4 [&_blockquote]:text-base-content/80',
        '[&_pre]:overflow-x-auto [&_pre]:rounded-field [&_pre]:border [&_pre]:border-(--hairline) [&_pre]:bg-base-200 [&_pre]:p-3 [&_pre]:text-sm',
        '[&_hr]:border-0 [&_hr]:border-t [&_hr]:border-(--hairline)',
        '[&_table]:w-full [&_table]:border-collapse [&_table]:text-sm',
        '[&_th]:border-b [&_th]:border-(--control-border) [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold',
        '[&_td]:border-b [&_td]:border-(--hairline) [&_td]:px-3 [&_td]:py-2',
        className,
      )}
    >
      {children}
    </div>
  );
}
