## Why

The `next` branch, its dev builds on npmjs and the `/ui/next/` docs add a promotion PR, a back-merge PR and ancestry checks to every release. Regular releases from `main` are simpler.

## What changes

- Remove the `next` branch workflow: dev builds, dev docs, the back-merge PR and the promotion PR.
- PRs target `main`; the Version packages PR publishes stable releases.
- The public API does not change; no semver bump beyond a docs patch.

## Impact

Spec `ui-release` drops the dev-build requirements. Consumers that install `@next` must switch to a stable range.
