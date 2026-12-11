# Release Rules

## Process

Two supported workflows:

### Tag manager (terminal)

Use `npm run release:patch|minor|major` for local releases. See [RELEASE.md](../RELEASE.md).

Script: `scripts/release-tag.ts` — bumps every package listed in `scripts/publishable-packages.json`, syncs doc pins, updates changelog and release JSON, creates git tags.

0.1.0 is already written into those package.json files. Publish that version with `npm run publish:packages`. Do not run `release:minor` or `changeset version` first.

### GitHub Actions

`.github/workflows/release.yml` is `workflow_dispatch` only. The `package` input is `all` or one of `@techystuff/herald-core`, `@techystuff/herald-react`, `@techystuff/herald-adapter-json`, `@techystuff/herald-adapter-rss`, and `@techystuff/herald-adapter-github`. `all` publishes those five in dependency order, core first. A single-package run publishes only that package. Tags look like `herald-core@0.1.1` and are pushed to `master`. The workflow bumps each `package.json` directly and does not run `changeset version`. `linked` only aligns packages that a changeset is already releasing.

Do not dispatch the workflow to publish the version already written in `package.json`. That workflow always bumps. `npm run publish:packages` publishes the committed versions.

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
- CI publish: `.github/workflows/release.yml` (trusted publishing, optional `NPM_TOKEN`)
