declare module 'virtual:changelog.md' {
  import type { ComponentType } from 'react';
  import type { DocsHeading } from './app/content/docsHeading';

  export const headings: DocsHeading[];
  const Content: ComponentType;
  export default Content;
}
