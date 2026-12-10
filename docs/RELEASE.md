# Release process

Herald supports two release workflows:

1. **Tag manager (local / manual)** — `scripts/release-tag.ts` (recommended for terminal use)
2. **Changesets (CI)** — GitHub Actions on merge to `master`

## Tag manager (terminal)

Cross-platform TypeScript script (works in PowerShell, Git Bash, Linux, macOS).

### Check current version

```bash
npm run release:current
```

### Bump version and tag

```bash
npm run release:patch    # 0.0.1 → 0.0.2
npm run release:minor    # 0.0.1 → 0.1.0
npm run release:major    # 0.0.1 → 1.0.0
```

Each command will:

1. Bump every package in `scripts/publishable-packages.json` to the same version
2. Sync version pins in docs and the changelog demo page
3. Update `CHANGELOG.md` via `generate-changelog.ts`
4. Generate `packages/core/src/releases/{version}.json`
5. Commit release files, create an annotated git tag (`vX.Y.Z`), and push

### Dry run

```bash
npm run release:patch:dry
npm run script:release-tag -- --minor --dry-run
```

On Windows, prefer dedicated scripts (`release:patch:dry`) over `npm run release:patch -- --dry-run` — npm may swallow flags.

### Prerelease

```bash
npm run release:tag -- --minor --name beta
# Creates v0.1.0-beta (skips CHANGELOG / release JSON)
```

### Publish to npm

```bash
npm run playground:install     # optional — test packed tarballs first
npm run dev:playground
npm run publish:packages:dry   # dry run
npm run publish:packages       # publish current versions
npm run release:package        # patch bump + tag + publish
```

See [NPM-PUBLISH.md](./NPM-PUBLISH.md) for org setup, tokens, and troubleshooting.

### Options

| Flag | Description |
|---|---|
| `--current` | Show latest tag and package version |
| `--patch` / `--minor` / `--major` | Semver bump |
| `--set-tag vX.Y.Z` | Set an explicit tag |
| `--name NAME` | Prerelease suffix (e.g. `beta`) |
| `--force` | Tag a commit that already has a tag |
| `--publish` | Build and publish to npm after tagging |
| `--dry-run` | Preview without changes |
| `--no-push` | Commit and tag locally only |

## Changesets (CI)

For PR-based releases with automated npm publish:

```bash
npm run release              # add a changeset
npm run release:version      # consume changesets locally
npm run release:publish      # publish to npm
```

The GitHub **Release** workflow is manual (`workflow_dispatch`). It runs `scripts/publish-packages.mjs` with provenance. It does not run on push. 0.1.0 is already versioned in the repo — publish that with `npm run publish:packages` instead of bumping again.

## Version pins

`scripts/sync-version-pins.mjs` updates semver strings in:

- `README.md`, package READMEs
- `apps/web/src/pages/changelog.tsx` (`/releases/X.Y.Z.json`)
- `docs/DEPLOYMENT.md`
- Root `package.json` herald dependency versions
- `packages/react/package.json` → `@techystuff/herald-core` semver range

Run automatically during `release:tag`, or manually:

```bash
VERSION_SEMVER=0.1.0 PREVIOUS_VERSION=0.0.1 node scripts/sync-version-pins.mjs
```

## Commit format

Release commits use `chore(release):` when possible so changelog scripts categorize them correctly.
