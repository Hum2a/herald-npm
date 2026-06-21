# Code Conventions

## Naming

- Adapters: camelCase factory functions — `githubReleases()`, `jsonAdapter()`
- Components: PascalCase — `HeraldWidget`, `HeraldProvider`
- Hooks: `useHerald` prefix — `useHerald()`, `useHeraldEntries()`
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
