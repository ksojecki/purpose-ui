import { Link, Menu, MenuItem, MenuTitle } from '@ksojecki/purpose-ui/navigation';
import type { DocsHeading } from '../content/manifest';

/** "On this page" list; each entry links to a heading id that `rehype-slug` rendered. */
export function TableOfContents({ headings }: { headings: DocsHeading[] }) {
  if (headings.length === 0) {
    return null;
  }
  return (
    <nav aria-label="On this page">
      <Menu className="w-full p-0" size="sm">
        <MenuTitle>On this page</MenuTitle>
        {headings.map((heading) => (
          <MenuItem key={heading.id}>
            <Link className={heading.depth === 3 ? 'pl-6' : undefined} to={{ hash: heading.id }}>
              {heading.text}
            </Link>
          </MenuItem>
        ))}
      </Menu>
    </nav>
  );
}
