import { renderMarkdownNodes } from '../internal/markdown/renderMarkdown';
import { Prose } from './Prose';

export interface MarkdownProps {
  /** Plain Markdown text to parse and render safely. */
  children: string;
  /** Additional classes applied to the `Prose` container. */
  className?: string;
}

/**
 * Renders plain Markdown safely inside `Prose` without injecting raw HTML or unsafe URLs.
 * Supports CommonMark core syntax plus GFM strikethrough, task lists, and tables.
 *
 * @example
 * ```tsx
 * <Markdown>{'# Release notes\n\n- **Faster** builds\n- [Docs](https://sojecki.pl/ui/)'}</Markdown>
 * ```
 *
 * @intent markdown, formatted text, preview, rich text
 */
export function Markdown({ children, className }: MarkdownProps) {
  return <Prose className={className}>{renderMarkdownNodes(children)}</Prose>;
}
