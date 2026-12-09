import { MDXProvider } from '@mdx-js/react';
import { Heading, Paragraph, Prose } from '@ksojecki/purpose-ui/typography';
import { Table } from '@ksojecki/purpose-ui/data';
import type { ComponentType, ReactNode } from 'react';
import { CodeBlock, type CodeBlockProps } from '../code/CodeBlock';
import { Example } from '../examples/Example';
import { StyleComparison } from '../generator/StyleComparison';
import { ThemeGenerator } from '../generator/ThemeGenerator';
import { DocsLink } from './DocsLink';

interface ChildrenProps {
  children?: ReactNode;
}

interface HeadingProps extends ChildrenProps {
  id?: string;
}

/** A run of page text between examples, set in the reading column; see `vite/remarkProseSections.ts`. */
function ProseSection({ children }: ChildrenProps) {
  return <Prose className="max-w-none!">{children}</Prose>;
}

export const mdxComponents = {
  a: DocsLink,
  Example,
  // Section headings follow the theme's `--heading-ink`, set from `headingColor` in generated themes.
  h2: ({ children, id }: HeadingProps) => (
    <Heading className="text-[var(--heading-ink,currentColor)]" id={id} level={2}>
      {children}
    </Heading>
  ),
  h3: ({ children, id }: HeadingProps) => (
    <Heading id={id} level={3}>
      {children}
    </Heading>
  ),
  p: ({ children }: ChildrenProps) => <Paragraph>{children}</Paragraph>,
  // Fenced code arrives with `html`, `source` and `language` from `vite/rehypeCodeBlocks.ts`.
  pre: ({ html, language, source }: CodeBlockProps) => (
    <CodeBlock html={html} language={language} source={source} />
  ),
  table: ({ children }: ChildrenProps) => (
    // Table sizes its rows at 12px for `sm`; `md` keeps body and inline code at 14px.
    <Table className="[&_tr>:first-child]:pl-0" tableSize="md">
      {children}
    </Table>
  ),
  ProseSection,
  StyleComparison,
  ThemeGenerator,
};

/** Full-width body for tools such as the theme generator; headings and paragraphs keep their own styles. */
function WideWrapper({ children }: ChildrenProps) {
  return <div className="flex flex-col gap-4">{children}</div>;
}

const wideComponents = { ...mdxComponents, wrapper: WideWrapper };

/** Renders an MDX page with every element mapped to a purpose-ui component. */
export function MdxBody({ Content, wide = false }: { Content: ComponentType; wide?: boolean }) {
  return (
    <MDXProvider components={wide ? wideComponents : mdxComponents}>
      <Content />
    </MDXProvider>
  );
}
