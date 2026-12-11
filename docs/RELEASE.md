# Release process

Herald supports two release workflows:

1. **GitHub Actions** — `.github/workflows/release.yml`, run manually from the Actions tab. Bumps the selected package (or all five), publishes in dependency order, and pushes tags such as `herald-core@0.1.1` to `master`. See the [Releasing](../README.md#releasing) section in the README.
2. **Tag manager (local)** — `scripts/release-tag.ts`. Bumps every package in `scripts/publishable-packages.json` to the same version.

Changesets is installed, and `.changeset/config.json` links every publishable package so they version together. The Actions workflow does not use Changesets, because that linked group cannot bump a single package.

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

`all` is those five packages, core first. Each package is bumped from its own `package.json` version. A run fails before publish if that version is already on npm or the tag already exists. Auth is npm trusted publishing (OIDC). If the `NPM_TOKEN` secret is set, it is passed as `NODE_AUTH_TOKEN`.

Vue, Svelte, and `@techystuff/herald-adapter-atom` are not in this workflow. Publish those with `npm run publish:packages` from a machine that can log in to npm.

## Changesets

Changesets remains a local tool. It does not publish on merge to `master`.

```bash
npm run release              # add a changeset
npm run release:version      # consume changesets locally
npm run release:publish      # publish to npm
```

Because the publishable packages are linked in `.changeset/config.json`, `changeset version` bumps them together. Use the Actions workflow above to bump one package.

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
