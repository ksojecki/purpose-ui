import { Link, Menu, MenuItem, MenuTitle } from '@ksojecki/purpose-ui/navigation';
import type { DocsHeading } from '../content/manifest';

const LINK_CLASS =
  'text-[13px] text-base-content/60 no-underline hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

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
            <Link
              className={heading.depth === 3 ? `${LINK_CLASS} pl-6` : LINK_CLASS}
              to={{ hash: heading.id }}
            >
              {heading.text}
            </Link>
          </MenuItem>
        ))}
      </Menu>
    </nav>
  );
}
