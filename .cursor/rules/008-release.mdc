# Release Rules

## Process

1. All version bumps go through Changesets — never edit `package.json` versions manually
2. Commits must follow conventional commits format (enforced by commitlint in CI)
3. On merge to main: `generate-changelog.ts` runs, then `draft-update-messages.ts`
4. Changesets action publishes to npm, then reports are regenerated and committed

## Changesets

- Add a changeset for every PR that changes public API: `npm run release`
- Breaking changes: major changeset + migration guide added to `/docs/migration/`
- Internal/tooling changes that don't affect published packages: no changeset needed

## CHANGELOG.md

- `CHANGELOG.md` is auto-maintained by `scripts/generate-changelog.ts`
- Never edit `CHANGELOG.md` manually — it will be overwritten on next release
- The generated release JSON in `packages/core/src/releases/` is the source for Herald's own update widget

## npm publishing

- All packages publish under the `@herald` scope
- Packages are published with `--access public`
- The `NPM_TOKEN` secret must be set in GitHub Actions
