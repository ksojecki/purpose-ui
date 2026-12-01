# Changesets

Add one with `pnpm changeset` in every PR to `next` that changes the published library. Pushes to `next` publish a `-next.<timestamp>` build to npmjs under the `next` tag; merging the Version packages PR on `main` publishes the stable release to npmjs. See the Releases section of CONTRIBUTING.md.
