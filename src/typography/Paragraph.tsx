import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/classNames';

export type ParagraphTone = 'default' | 'muted';

export interface ParagraphProps {
  children: ReactNode;
  className?: string;
  /**
   * `default` uses the text colour of its container; `muted` uses it at 70%, for secondary text.
   * Both follow the container, so a paragraph stays readable on a solid alert or a coloured hero.
   *
   * @default 'default'
   */
  tone?: ParagraphTone;
}

const PARAGRAPH_TONE_CLASS_NAMES: Record<ParagraphTone, string> = {
  // No colour of its own: on the page this is base content, set on the body.
  default: '',
  muted: 'text-current/70',
};

/**
 * Body text paragraph. `tone="muted"` for secondary text.
 *
 * @example
 * ```tsx
 * <Paragraph tone="muted">Updated two hours ago.</Paragraph>
 * ```
 *
 * @intent paragraph, body text
 */
export function Paragraph({ children, className, tone = 'default' }: ParagraphProps) {
  return (
    <p className={joinClassNames('leading-6', PARAGRAPH_TONE_CLASS_NAMES[tone], className)}>
      {children}
    </p>
  );
}
