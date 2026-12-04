# Design

## Levels through type

Level one is the section title: 15px, weight 600, heading colour. Level two is the group label: 13px, weight 500, base content at 60%. Level three is the link: 14px at 75%, full colour on hover. Space separates the levels (28px above a section, 14px above a group). Dividers, dots, chevrons and a rail would each add a line without adding information, so none are used.

## Current link

The current link has primary ink, weight 500 and a 3px by 14px marker at the left edge, drawn with `::before` and coloured by `--nav-marker`. A fill and a bold weight on top of the marker were three signals for one fact.

## Groups as nested lists

`SideNavGroup` renders an `li` holding a titled `ul`, so a screen reader announces the group name and its link count. A section's list can mix plain links and groups.

## Docs subgroups

`subgroup` in a component page's frontmatter names one of the group's entries in `SUBGROUPS` (`groups.ts`). The manifest throws on an unknown value. Pages without a subgroup render first as plain links.
