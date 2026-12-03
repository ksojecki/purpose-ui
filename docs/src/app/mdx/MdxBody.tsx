import { MDXProvider } from '@mdx-js/react';
import { Heading, Paragraph, Prose } from '@ksojecki/purpose-ui/typography';
import { Table } from '@ksojecki/purpose-ui/data';
import type { ComponentType, ReactNode } from 'react';
import { Example } from '../examples/Example';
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
  return <Prose className="max-w-3xl">{children}</Prose>;
}

export const mdxComponents = {
  a: DocsLink,
  Example,
  // Section headings carry the secondary ink, so the theme's secondary shows on every page.
  h2: ({ children, id }: HeadingProps) => (
    <Heading className="text-[var(--color-secondary-ink,var(--color-secondary))]" id={id} level={2}>
      {children}
    </Heading>
  ),
  h3: ({ children, id }: HeadingProps) => (
    <Heading id={id} level={3}>
      {children}
    </Heading>
  ),
  p: ({ children }: ChildrenProps) => <Paragraph>{children}</Paragraph>,
  // A long line scrolls inside the block instead of widening the page; focusable so keys can scroll it.
  pre: ({ children }: ChildrenProps) => (
    <pre className="overflow-x-auto" tabIndex={0}>
      {children}
    </pre>
  ),
  table: ({ children }: ChildrenProps) => <Table>{children}</Table>,
  ProseSection,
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
