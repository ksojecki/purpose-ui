import { MDXProvider } from '@mdx-js/react';
import { Heading, Paragraph, Prose } from '@ksojecki/purpose-ui/typography';
import { Table } from '@ksojecki/purpose-ui/data';
import { Children, isValidElement, type ComponentType, type ReactNode } from 'react';
import { Example } from '../examples/Example';
import { ThemeGenerator } from '../generator/ThemeGenerator';
import { DocsLink } from './DocsLink';

interface ChildrenProps {
  children?: ReactNode;
}

interface HeadingProps extends ChildrenProps {
  id?: string;
}

function isExample(node: ReactNode) {
  return isValidElement(node) && (node.type === Example || node.type === ThemeGenerator);
}

/** Splits the page so prose sits in `Prose` and each example keeps its own styles at full width. */
function ProseWrapper({ children }: ChildrenProps) {
  const blocks: ReactNode[][] = [[]];
  for (const child of Children.toArray(children)) {
    if (isExample(child)) {
      blocks.push([child], []);
    } else {
      blocks[blocks.length - 1].push(child);
    }
  }
  return blocks
    .filter((block) => block.length > 0)
    .map((block, index) =>
      block.length === 1 && isExample(block[0]) ? (
        block[0]
      ) : (
        <Prose className="max-w-3xl" key={index}>
          {block}
        </Prose>
      ),
    );
}

export const mdxComponents = {
  a: DocsLink,
  Example,
  h2: ({ children, id }: HeadingProps) => (
    <Heading id={id} level={2}>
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
  ThemeGenerator,
  wrapper: ProseWrapper,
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
