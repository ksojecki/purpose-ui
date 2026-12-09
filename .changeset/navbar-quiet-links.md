---
'@ksojecki/purpose-ui': minor
---

`Navbar` links now sit next to the brand, with a 32px gap, and `end` controls stay at the right edge. Apps that relied on right-aligned links will see them move left.

Links that are not the current page use muted navbar text. The current link uses full navbar text on a lighter tint, without a border. The brand link is weight 500 and the mobile menu icon is 20px.

Theme authors with a pinned `--navbar-content` override should check its contrast on `--navbar-bg`, since muted links use 82% of that colour.
