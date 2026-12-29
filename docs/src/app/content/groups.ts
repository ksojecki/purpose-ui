/** Component groups, in sidebar order. Each id is a public subpath: `@ksojecki/purpose-ui/<id>`. */
export const GROUPS = [
  {
    id: 'actions',
    label: 'Actions',
    description: 'Buttons and button groups that start an action.',
  },
  {
    id: 'forms',
    label: 'Forms',
    description: 'Labelled controls, pickers, filters and form actions.',
  },
  {
    id: 'feedback',
    label: 'Feedback',
    description: 'Status messages, badges, progress and loading states.',
  },
  { id: 'data', label: 'Data', description: 'Tables and key figures.' },
  { id: 'charts', label: 'Charts', description: 'Line charts and scatter plots.' },
  {
    id: 'icons',
    label: 'Icons',
    description: 'The provider that gives components their icons.',
  },
  { id: 'layout', label: 'Layout', description: 'Pages, sections, cards and other containers.' },
  { id: 'navigation', label: 'Navigation', description: 'Links, menus and dropdowns.' },
  { id: 'overlays', label: 'Overlays', description: 'Dialogs and consent prompts above the page.' },
  {
    id: 'provider',
    label: 'Provider',
    description: 'The root provider that sets up icons, the router and the colour scheme.',
  },
  {
    id: 'react-router',
    label: 'React Router',
    description: 'The provider that connects links and the page outlet to React Router.',
  },
  {
    id: 'tabler-icons',
    label: 'Tabler icons',
    description: 'The Tabler set for the icon provider.',
  },
  {
    id: 'theming',
    label: 'Theming',
    description: 'Runtime themes a user picks and keeps in the browser.',
  },
  {
    id: 'typography',
    label: 'Typography',
    description: 'Headings, paragraphs and long-form text.',
  },
] as const;

export type GroupId = (typeof GROUPS)[number]['id'];

export const GROUP_IDS = GROUPS.map((group) => group.id) as [GroupId, ...GroupId[]];

/**
 * Second navigation level for groups long enough to need it, in sidebar order. A page opts in
 * with a `subgroup` frontmatter value from its group's list.
 */
export const SUBGROUPS: Partial<Record<GroupId, readonly string[]>> = {
  forms: ['Text entry', 'Choice', 'Pickers', 'Structure'],
};
