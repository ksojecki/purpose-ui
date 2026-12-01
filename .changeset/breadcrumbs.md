---
'@ksojecki/purpose-ui': minor
'@ksojecki/purpose-ui-docs': minor
---

Add `Breadcrumbs` to `@ksojecki/purpose-ui/navigation`. Pass `items` (`{ label, to? }`) from the top level to the current page; earlier items render as router links and the last one as text with `aria-current="page"`, inside a `<nav>` named by `label` (default "Breadcrumb").
