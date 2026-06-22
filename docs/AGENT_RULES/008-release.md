# Release Rules

## Process

Two supported workflows:

### Tag manager (terminal)

Use `npm run release:patch|minor|major` for local releases. See [RELEASE.md](../RELEASE.md).

Script: `scripts/release-tag.ts` — bumps `@techystuff/herald-core` and `@techystuff/herald-react`, syncs doc pins, updates changelog and release JSON, creates git tags.

### Changesets (CI)

1. Add a changeset for public API changes: `npm run release`
2. On merge to `master`: GitHub Actions runs `changeset publish`
3. `generate-changelog.ts` and `draft-update-messages.ts` run in the release workflow

Commits should follow conventional commits format for changelog generation.

## Changesets

- Add a changeset for every PR that changes public API: `npm run release`
- Breaking changes: major changeset + migration guide added to `/docs/migration/`
- Internal/tooling changes that don't affect published packages: no changeset needed

## CHANGELOG.md

- `CHANGELOG.md` is auto-maintained by `scripts/generate-changelog.ts`
- Never edit `CHANGELOG.md` manually — it will be overwritten on next release
- The generated release JSON in `packages/core/src/releases/` is the source for Herald's own update widget

## npm publishing

- All packages publish under the `@techystuff` scope
- Packages are published with `--access public`
- Setup guide: [NPM-PUBLISH.md](../NPM-PUBLISH.md)
- Local publish: `npm run publish:packages` or `npm run publish:packages:dry`
- Tag + publish: `npm run release:package`
- CI publish: `NPM_TOKEN` secret in GitHub Actions
