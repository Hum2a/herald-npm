# Herald — Project Overview

Herald is a framework-agnostic npm package ecosystem for building "What's New"
and update boards in any JavaScript application.

## Packages

- `@techystuff/herald-core` — zero-dependency logic layer, all business logic lives here
- `@techystuff/herald-react` — React hooks and components (thin wrapper over core)
- `@techystuff/herald-vue` — Vue 3 composables and components
- `@techystuff/herald-svelte` — Svelte 5 stores and components
- `@techystuff/herald-adapter-*` — optional republish of the core adapters (`json`, `github`, `rss`, `atom`)
- `apps/web` — documentation and marketing site at heraldjs.humza-butt.space
- `apps/playground` — consumer test app for installed packages

## Key principles

1. `@techystuff/herald-core` has zero runtime dependencies — check before adding anything
2. Every content source implements the `HeraldAdapter` interface
3. Seen/unseen state storage is always the consumer's responsibility
4. All public API surface is fully typed with explicit return types
5. Every public export has a JSDoc comment with at least one `@example`
6. SSR safety is non-negotiable — no top-level browser API access in core

## Monorepo tooling

- **npm workspaces** for package linking
- **tsup** for bundling each package (ESM + CJS output)
- **Vitest** for all testing
- **Changesets** + **release-tag.ts** for versioning and publishing
- **GitHub Actions** for CI/CD
- **Husky** for pre-commit hooks (agent rule sync)

## Commit convention

`type(scope): subject` — e.g. `feat(core): add rss adapter`
Scopes: core, react, vue, svelte, web-component, adapters, docs, web, playground, scripts, ci, release
