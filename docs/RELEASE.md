# Release process

Herald supports two release workflows:

1. **GitHub Actions** — `.github/workflows/release.yml`, run manually from the Actions tab. Bumps the selected package (or all five), publishes in dependency order, and pushes tags such as `herald-core@0.1.1` to `master`. See the [Releasing](../README.md#releasing) section in the README.
2. **Tag manager (local)** — `scripts/release-tag.ts`. Bumps every package in `scripts/publishable-packages.json` to the same version.

Changesets is installed. `linked` in `.changeset/config.json` aligns the bump only for linked packages that a changeset is already releasing. A changeset for one package bumps that package. The Actions workflow does not use Changesets; it bumps the selected `package.json` versions directly.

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

## GitHub Actions

Workflow: `.github/workflows/release.yml` (`workflow_dispatch` only).

| Input | Values |
|---|---|
| `package` | `all`, or one of `@techystuff/herald-core`, `@techystuff/herald-react`, `@techystuff/herald-adapter-json`, `@techystuff/herald-adapter-rss`, `@techystuff/herald-adapter-github` |
| `bump` | `patch` (default), `minor`, `major` |
| `dry_run` | `false` (default). `true` runs the bump, the npm version check, build, test, and lint, and does not publish or push |

`all` publishes those five packages, core first. A single-package run publishes only that package. Each package is bumped from its own `package.json` version. A version that is already on npm is skipped, so a later failure in the same run can be retried. The run stops when every selected package is already published and tagged, and when a tag exists for a version that is not on npm. Auth is npm trusted publishing (OIDC) on Node 22.14 or newer. If the `NPM_TOKEN` secret is set, it is passed as `NODE_AUTH_TOKEN`.

Vue, Svelte, and `@techystuff/herald-adapter-atom` are not in this workflow. `npm run publish:packages` requires every package in `scripts/publishable-packages.json` to share one version, then publishes all of them, so it cannot publish only these three after a single-package release. From a logged-in machine:

```bash
npm publish --access public --workspace @techystuff/herald-vue
npm publish --access public --workspace @techystuff/herald-svelte
npm publish --access public --workspace @techystuff/herald-adapter-atom
```

## Changesets

Changesets remains a local tool. It does not publish on merge to `master`.

```bash
npm run release              # add a changeset
npm run release:version      # consume changesets locally
npm run release:publish      # publish to npm
```

`linked` does not add untouched packages to a release. Use the Actions workflow above when you want a bump without writing a changeset. The tag manager still bumps every publishable package to one shared version.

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
