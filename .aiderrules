# Herald — Project Overview

Herald is a framework-agnostic npm package ecosystem for building "What's New"
and update boards in any JavaScript application.

## Packages

- `@techystuff/herald-core` — zero-dependency logic layer, all business logic lives here
- `@techystuff/herald-react` — React hooks and components (thin wrapper over core)
- `@techystuff/herald-vue` — Vue 3 composables and components
- `@techystuff/herald-svelte` — Svelte 5 stores and components
- `@techystuff/herald-adapter-*` — optional republish of the core adapters (`json`, `github`, `rss`, `atom`)
- `apps/web` — documentation and marketing site at heraldjs.dev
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


---

# Architecture Rules

## Dependency direction

- NEVER import from a framework package (`@techystuff/herald-react`, etc.) into `@techystuff/herald-core`
- NEVER use `document`, `window`, `localStorage`, or any browser API directly in core
- Framework wrappers may only import from `@techystuff/herald-core` — never from each other
- All cross-package imports must use the package's public `index.ts`, never deep imports

## Core constraints

- `HeraldAdapter` is the only way to bring data into Herald
- `SeenAdapter` is the only way to read/write seen state
- `HeraldEntry` is the canonical data shape — adapters must map to it completely
- The `herald()` function is the single entry point for consumers

## File structure rules

- One primary export per file where possible
- `index.ts` files re-export only — no logic
- Test files live under `tests/` in each package root, mirroring `src/` structure
- Scripts live in `scripts/` at the monorepo root
- Agent rules live in `docs/AGENT_RULES/` — never edit the derived files directly


---

# Code Conventions

## Naming

- Adapters: camelCase factory functions — `githubReleases()`, `jsonAdapter()`
- Components: PascalCase — `HeraldWidget`, `HeraldProvider`
- Hooks: `useHerald()`, `useHeraldUi()`
- Context: `HeraldContext`, `HeraldProviderProps`
- Types/interfaces: PascalCase, no `I` prefix — `HeraldEntry`, not `IHeraldEntry`
- Type aliases for unions, interfaces for object shapes

## TypeScript

- `strict: true` always — no exceptions
- No `any` — use `unknown` and narrow
- All public functions must have explicit return types
- All public types must be exported from the package index
- Prefer `type` imports for type-only imports

## Formatting & style

- 2-space indentation
- Single quotes
- No semicolons at end of statements (tsup handles this)
- Arrow functions for callbacks, named functions for exports
- `void` operator for fire-and-forget async calls in event handlers

## Documentation

- Every exported function, type, and interface gets a JSDoc block
- Every JSDoc block includes at least one `@example`
- Keep prose minimal — lead with the example, follow with explanation


---

# @techystuff/herald-core Rules

## Hard constraints

- Zero runtime dependencies — `package.json` dependencies field must stay empty
- No DOM access — all browser interaction goes through `SeenAdapter` or is done by the consumer
- SSR safe — every code path must work in a Node.js environment
- No `process.env` access — configuration is passed explicitly by the consumer

## Public API surface

The public API is:
- `herald(config)` — initialise an instance
- `HeraldAdapter` — content source interface
- `SeenAdapter` — seen state interface
- `HeraldEntry` — canonical data shape
- `HeraldConfig` — configuration object
- `HeraldInstance` — return type of `herald()`
- Built-in adapters: `jsonAdapter`, `githubReleases`, `rssAdapter`, `atomAdapter`
- Built-in presets: `localStorageSeen`, `memorySeen`, `indexedDBSeen`
- Error classes: `HeraldAdapterError`, `HeraldConfigError`

## Adding to core

When adding a new export to core:
1. Implement in `src/` with full types and JSDoc
2. Export from `src/index.ts`
3. Add tests in `tests/`
4. Update `docs/llms.txt`
5. Update `docs/ADAPTERS.md` if it's an adapter


---

# Adapter Rules

Every adapter MUST:

1. Implement the `HeraldAdapter` interface exactly — `name` string and `fetch()` method
2. Be a factory function called with config that returns the adapter object
3. Handle network errors and throw `HeraldAdapterError` with the adapter name
4. Handle empty/null responses and return `[]` — never throw on empty
5. Handle malformed/unexpected API shapes gracefully
6. Map all fields to `HeraldEntry` — never expose raw source API shapes
7. Convert all date fields to `Date` objects
8. Have a JSDoc `@example` showing the minimal usage

## Required test cases (minimum 4 per adapter)

1. ✅ Success — normalises response to `HeraldEntry[]` correctly
2. ✅ Empty — returns `[]` when source has no entries
3. ✅ Network error — throws `HeraldAdapterError`
4. ✅ Malformed data — throws `HeraldAdapterError` or returns `[]` gracefully

## Factory function template

```ts
export function myAdapter(config: MyAdapterConfig): HeraldAdapter {
  return {
    name: 'my-adapter',
    async fetch(): Promise<HeraldEntry[]> {
      // implementation
    },
  }
}
```


---

# Framework Wrapper Rules

## Core discipline

- Wrappers are thin — all logic lives in `@techystuff/herald-core`, never duplicated
- Hooks and composables proxy core state; they do not manage their own state machines
- No framework-specific APIs in business logic — lifecycle hooks only for setup/teardown
- All components must be fully typed with exported prop interfaces

## React specific

- `HeraldProvider` accepts `config: HeraldConfig` and calls `herald(config)` internally
- `useHerald()` reads from context — must throw a clear error if used outside provider
- `useHeraldUi()` reads panel open state inside `HeraldRoot`
- `HeraldWidget` is the drop-in component — should work with zero props
- Primitive components (`HeraldRoot`, `HeraldTrigger`, `HeraldPanel`, `HeraldItem`) expose composition API
- Use `data-herald-*` attributes on DOM elements for CSS targeting by consumers

## Component variants

All variants (modal, drawer, popover, banner, inline) are controlled via the `variant` prop.
Variant-specific layout is achieved via `data-variant` attribute + consumer CSS, not JS branching.

## Headless API

The hook alone (`useHerald`) must be sufficient to build any custom UI. The drop-in components
are convenience wrappers — never required.

## Vue specific

- Same component and composable names as React: `HeraldProvider`, `HeraldWidget`, `useHerald`, `HeraldRoot`, `HeraldTrigger`, `HeraldPanel`, `HeraldItem`, `useHeraldUi`
- `useHerald()` returns Vue refs. It throws if called outside `HeraldProvider`
- Create the Herald instance once inside `HeraldProvider` and call `dispose()` from `onScopeDispose`
- Components are render functions so the package builds with tsup (ESM and CJS) and does not need an SFC compiler

## Svelte specific

- Same public component names as React, plus `heraldStore(config)` for use outside a component
- `useHerald()` returns Svelte stores and throws outside `HeraldProvider`
- `heraldStore().destroy()` calls `dispose()`
- Components are Svelte 5 (runes). The published package is ESM-only
- Peer dependency is `svelte` >= 5


---

# Testing Rules

## Tooling

- **Vitest** for all tests — no Jest
- **MSW** (Mock Service Worker) for all HTTP mocking in adapter tests — no `vi.mock` of fetch
  (Exception: `vi.fn()` for fetch is acceptable in simple unit tests where MSW is overkill)
- **@testing-library/react** for hook and component tests
- **memorySeen()** in all tests — never real localStorage or indexedDB

## Coverage thresholds

Enforced in CI via `vitest.config.ts`:
- Lines: 80% minimum
- Functions: 80% minimum
- Branches: 80% minimum
- Statements: 80% minimum

## Rules

- Test files import from the package index, never from internal files
- Snapshot tests are banned — too brittle, test behaviour instead
- Every test description reads like a sentence: "returns empty array when no entries"
- Group related tests in `describe` blocks matching the function/component name
- Use `beforeEach` for shared setup, never shared mutable state between tests
- Async tests must `await` all async operations — no floating promises

## Required adapter test cases

Every adapter needs these 4 minimum:
1. Normalises success response to `HeraldEntry[]`
2. Returns `[]` on empty response
3. Throws `HeraldAdapterError` on network failure
4. Throws `HeraldAdapterError` or returns `[]` on malformed data


---

# Documentation Rules

## Code documentation

- Every public export: JSDoc with `@example`
- Every adapter: JSDoc with minimal example and optional advanced example
- Keep prose minimal — code first, explanation after

## Docs site

- Every adapter has a dedicated page under `/docs/adapters/[name]`
- Custom adapters documented at `/docs/adapters/custom`
- Every storage recipe has a dedicated page under `/docs/seen-state/[stack]`
- Styling guide at `/docs/styling`
- Every example on the docs site must be runnable — no pseudo-code
- The `/docs/llms` page is a complete, prose summary of all Herald concepts

## Contributor docs

- `docs/PLAYGROUND.md` — consumer test app
- `docs/SCRIPTS.md` — root script catalog
- `docs/STYLING.md` — CSS attribute reference

## llms.txt

Update `docs/llms.txt` whenever:
- A new adapter is added
- A public interface changes
- A new seen state preset is added
- The `herald()` config shape changes

## Writing style

- Assume the reader is a competent developer
- Write from what the developer controls, not how Herald is implemented internally
- Active voice: "Pass a `seen` adapter" not "A `seen` adapter should be passed"
- Code examples use real variable names, not `foo` or `bar`
- Stack-specific examples are labelled clearly: "Next.js + Prisma", "SvelteKit + Drizzle"


---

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


---

# Agent Rules Sync

## Source of truth

`docs/AGENT_RULES/` contains the canonical rule files, numbered for load order.
`docs/AGENT_IGNORE` contains the canonical ignore list for agent indexing.

Never edit any of the following directly — they are generated:

- `.cursor/rules/*.mdc`
- `.claude/CLAUDE.md`
- `.windsurfrules`
- `.aiderrules`
- `copilot-instructions.md`
- `.cursorignore`
- `.aiderignore`
- `.codeiumignore` (Windsurf)
- `.claudeignore`

## Sync process

Run `npm run sync:agent-rules` after any change to `docs/AGENT_RULES/` or `docs/AGENT_IGNORE`.
This runs automatically as a pre-commit hook via Husky.

## Adding new rules

1. Create a new file in `docs/AGENT_RULES/` with the next available number prefix
2. Run `npm run sync:agent-rules`
3. Commit both the source file and all derived files

## Updating ignore patterns

1. Edit `docs/AGENT_IGNORE`
2. Run `npm run sync:agent-rules`
3. Commit the source file and all derived ignore files

## Numbering scheme

- `000` — project overview (always first)
- `001-099` — architecture and conventions
- `100+` reserved for future package-specific or workflow-specific rules
