import type { ComponentType } from 'react';
import Changelog, { headings as changelogHeadings } from 'virtual:changelog.md';
import type { DocsHeading } from './docsHeading';
import { GROUPS, SUBGROUPS, type GroupId } from './groups';

export type { DocsHeading };

interface MdxModule<Frontmatter> {
  default: ComponentType;
  frontmatter: Frontmatter;
  headings: DocsHeading[];
}

export type GuideSection = 'top' | 'guides';

interface GuideFrontmatter {
  description: string;
  /** Large heading of the page; the title stays in the navigation and the browser tab. */
  headline?: string;
  /** `wide` drops the contents column so the body uses the full width. */
  layout?: 'wide';
  order: number;
  /** Sidebar placement; defaults to `guides`. */
  section?: GuideSection;
  title: string;
}

interface ComponentFrontmatter {
  /** Exported components documented on the page; each gets a props table. The first is the main one. */
  components: string[];
  description: string;
  group: GroupId;
  /** Names for the page's import line when they differ from `components`, such as hooks. */
  imports?: string[];
  /** Second navigation level inside the group; one of the group's `SUBGROUPS`. */
  subgroup?: string;
  title: string;
}

interface PageBase {
  Content?: ComponentType;
  description: string;
  headings: DocsHeading[];
  path: string;
  title: string;
}

export interface GuidePage extends PageBase {
  Content: ComponentType;
  headline?: string;
  kind: 'guide';
  layout?: 'wide';
  order: number;
  section: GuideSection;
}

export interface ComponentPage extends PageBase {
  Content: ComponentType;
  components: string[];
  group: GroupId;
  id: string;
  subgroup?: string;
  kind: 'component';
}

export interface ChangelogPage extends PageBase {
  Content: ComponentType;
  kind: 'changelog';
}

export interface ComponentsIndexPage extends PageBase {
  kind: 'components';
}

export type DocsPage = GuidePage | ChangelogPage | ComponentPage | ComponentsIndexPage;

const guideModules = import.meta.glob<MdxModule<GuideFrontmatter>>('../../content/guides/*.mdx', {
  eager: true,
});
const componentModules = import.meta.glob<MdxModule<ComponentFrontmatter>>(
  '../../content/components/*.mdx',
  { eager: true },
);

function idOf(file: string) {
  return file.slice(file.lastIndexOf('/') + 1, -'.mdx'.length);
}

export function guidePath(id: string) {
  return id === 'overview' ? '/' : `/${id}/`;
}

export function componentPath(id: string) {
  return `/components/${id}/`;
}

export const COMPONENTS_PATH = '/components/';

export const guides: GuidePage[] = Object.entries(guideModules)
  .map(([file, module]) => ({
    Content: module.default,
    description: module.frontmatter.description,
    headings: module.headings,
    headline: module.frontmatter.headline,
    kind: 'guide' as const,
    layout: module.frontmatter.layout,
    order: module.frontmatter.order,
    path: guidePath(idOf(file)),
    section: module.frontmatter.section ?? 'guides',
    title: module.frontmatter.title,
  }))
  .toSorted((a, b) => a.order - b.order);

export const componentPages: ComponentPage[] = Object.entries(componentModules)
  .map(([file, module]) => {
    const id = idOf(file);
    if (!GROUPS.some((group) => group.id === module.frontmatter.group)) {
      throw new Error(`Unknown group "${module.frontmatter.group}" in ${id}.mdx`);
    }
    const { subgroup } = module.frontmatter;
    if (subgroup !== undefined && !SUBGROUPS[module.frontmatter.group]?.includes(subgroup)) {
      throw new Error(`Unknown subgroup "${subgroup}" in ${id}.mdx`);
    }
    return {
      Content: module.default,
      components: module.frontmatter.components,
      description: module.frontmatter.description,
      group: module.frontmatter.group,
      headings: module.headings,
      id,
      kind: 'component' as const,
      path: componentPath(id),
      subgroup,
      title: module.frontmatter.title,
    };
  })
  .toSorted((a, b) => a.title.localeCompare(b.title));

export const CHANGELOG_PATH = '/changelog/';

/** Versions only in the contents list; every version repeats the same change-type headings. */
const changelogPage: ChangelogPage = {
  Content: Changelog,
  description: 'What changed in each @ksojecki/purpose-ui release, newest first.',
  headings: changelogHeadings.filter((heading) => heading.depth === 2),
  kind: 'changelog',
  path: CHANGELOG_PATH,
  title: 'Changelog',
};

const componentsIndex: ComponentsIndexPage = {
  description: 'Every @ksojecki/purpose-ui component, grouped by import subpath.',
  headings: [],
  kind: 'components',
  path: COMPONENTS_PATH,
  title: 'Components',
};

/** Every page: the routes, the navigation and the pre-render list all come from here. */
export const docsPages: DocsPage[] = [...guides, changelogPage, componentsIndex, ...componentPages];

export function findPage(path: string): DocsPage | undefined {
  const normalized = path.endsWith('/') ? path : `${path}/`;
  return docsPages.find((page) => page.path === normalized);
}

/** Browser tab title of a page; the pre-render and client navigation both use it. */
export function pageTitle(page: DocsPage, brand: string) {
  return page.path === '/' ? brand : `${page.title} · ${brand}`;
}
