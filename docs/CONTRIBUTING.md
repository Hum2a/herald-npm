# Contributing to Herald

Thanks for your interest in Herald. This monorepo contains the core library, framework bindings, documentation site, consumer playground, and release tooling.

## Prerequisites

- Node.js 18+
- npm 10+

## Setup

```bash
git clone https://github.com/Hum2a/herald-npm.git
cd herald-npm
npm ci
npm run build
npm test
```

## Project layout

| Path | Purpose |
|---|---|
| `packages/core` | `@techystuff/herald-core` — framework-agnostic logic |
| `packages/react` | `@techystuff/herald-react` — React hooks and components |
| `packages/vue` | `@techystuff/herald-vue` — Vue 3 composables and components |
| `packages/svelte` | `@techystuff/herald-svelte` — Svelte 5 stores and components |
| `packages/adapters/*` | Optional adapter packages that re-export core adapters |
| `apps/web` | Documentation site at [heraldjs.dev](https://heraldjs.dev) |
| `apps/playground` | Consumer test app — exercises installed packages |
| `docs/` | Source docs consumed by the site and agent rules |
| `scripts/` | Release, publish, playground, and report generators |

## Development workflow

```bash
# Build all packages
npm run build

# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Typecheck
npm run typecheck

# Docs site (port 5173)
npm run dev

# Consumer test app (port 5190)
npm run dev:playground
```

On Windows, use the workspace scripts above. Turborepo may not run persistent dev tasks reliably — root `dev` bypasses Turbo for the docs site.

See [SCRIPTS.md](./SCRIPTS.md) for the full script catalog.

## Testing package changes

Before publishing, verify packages as a downstream consumer would:

```bash
npm run playground:install   # install from npm pack tarballs
npm run dev:playground
```

See [PLAYGROUND.md](./PLAYGROUND.md).

## Commit messages

We recommend [Conventional Commits](https://www.conventionalcommits.org/) so release and changelog scripts can categorize changes:

```
type(scope): subject
```

Allowed scopes: `core`, `react`, `vue`, `svelte`, `web-component`, `adapters`, `docs`, `web`, `playground`, `scripts`, `ci`, `release`.

Examples:

```
feat(core): add rssAdapter
fix(react): correct unread badge count
docs(web): add indexedDB seen-state page
```

## Pull requests

1. Branch from `master`
2. Keep changes focused — one feature or fix per PR when possible
3. Add or update tests for behavioral changes in `packages/core` and `packages/react`
4. Update docs in `docs/` and `apps/web` when public APIs change
5. Test in `apps/playground` when changing published package behaviour
6. Ensure `npm run build`, `npm test`, and `npm run typecheck` pass locally

## Releases

Humza cuts npm versions from **Actions → Release** (`.github/workflows/release.yml`). Pick a package (`all` or one of the five) and a bump. The workflow publishes that selection and pushes the version commit to `master`. See the [Releasing](../README.md#releasing) section in the README for the one-time trusted-publisher setup.

The terminal tag manager (`npm run release:patch` and `npm run publish:packages`) still bumps every publishable package to one version and publishes the versions already in `package.json`. The Release workflow bumps the package you pick and does not run `changeset version`. A changeset for one package still bumps that package; `linked` only aligns packages that are both being released.

Do not bump package versions manually in PRs.

## Adding an adapter

See [ADAPTERS.md](./ADAPTERS.md) for the adapter contract, error handling, and test expectations.

## Documentation checklist

When changing public API:

- [ ] `docs/llms.txt`
- [ ] Relevant page under `apps/web/src/pages/docs/`
- [ ] Package README if install/usage examples change
- [ ] `npm run sync:agent-rules` if editing `docs/AGENT_RULES/`

## Questions

Open an issue at [github.com/Hum2a/herald-npm/issues](https://github.com/Hum2a/herald-npm/issues).
