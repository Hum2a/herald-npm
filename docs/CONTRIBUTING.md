# Contributing to Herald

Thanks for your interest in Herald. This monorepo contains the core library, framework bindings, documentation site, and release tooling.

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
| `packages/core` | Framework-agnostic Herald logic |
| `packages/react` | React hooks and components |
| `packages/vue` | Vue bindings (in progress) |
| `packages/svelte` | Svelte bindings (in progress) |
| `apps/web` | Documentation site at [heraldjs.dev](https://heraldjs.dev) |
| `docs/` | Source docs consumed by the site and agent rules |
| `scripts/` | Changelog, release entries, and report generators |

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

# Docs site dev server
npm run dev -w apps/web
```

On Windows, prefer the workspace scripts above. Turborepo may not run reliably in all environments.

## Commit messages

We recommend [Conventional Commits](https://www.conventionalcommits.org/) so release and changelog scripts can categorize changes:

```
type(scope): subject
```

Allowed scopes: `core`, `react`, `vue`, `svelte`, `web-component`, `adapters`, `docs`, `web`, `scripts`, `ci`, `release`.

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
5. Ensure `npm run build`, `npm test`, and `npm run typecheck` pass locally

## Releases

Published packages use [Changesets](https://github.com/changesets/changesets). Do not bump versions manually in PRs.

1. Add a changeset: `npm run release`
2. Merge to `master`
3. The release workflow versions packages and publishes to npm

## Adding an adapter

See `docs/ADAPTERS.md` and `docs/cursor-prompts/02-implement-adapter.md` for the adapter contract and test expectations.

## Questions

Open an issue at [github.com/Hum2a/herald-npm/issues](https://github.com/Hum2a/herald-npm/issues).
