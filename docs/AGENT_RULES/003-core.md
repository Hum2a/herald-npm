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
