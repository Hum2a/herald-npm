# Herald — Project Overview

Herald is a framework-agnostic npm package ecosystem for building "What's New"
and update boards in any JavaScript application.

## Packages

- `@techystuff/herald-core` — zero-dependency logic layer, all business logic lives here
- `@techystuff/herald-react` — React hooks and components (thin wrapper over core)
- `@techystuff/herald-vue` — Vue composables and components
- `@techystuff/herald-svelte` — Svelte stores and components
- `@techystuff/herald-adapters/*` — optional heavy adapters (Contentful, Sanity, Notion)
- `apps/web` — documentation and marketing site, dogfoods Herald itself

## Key principles

1. `@techystuff/herald-core` has zero runtime dependencies — check before adding anything
2. Every content source implements the `HeraldAdapter` interface
3. Seen/unseen state storage is always the consumer's responsibility
4. All public API surface is fully typed with explicit return types
5. Every public export has a JSDoc comment with at least one `@example`
6. SSR safety is non-negotiable — no top-level browser API access in core

## Monorepo tooling

- **npm workspaces** + **Turborepo** for task orchestration
- **tsup** for bundling each package (ESM + CJS output)
- **Vitest** for all testing
- **Changesets** for versioning and publishing
- **GitHub Actions** for CI/CD
- **Husky** for pre-commit hooks (agent rule sync)

## Commit convention

`type(scope): subject` — e.g. `feat(core): add rss adapter`
Scopes: core, react, vue, svelte, web-component, adapters, docs, web, scripts, ci, release
