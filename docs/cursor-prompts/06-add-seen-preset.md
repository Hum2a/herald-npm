# Prompt Kit 06 — Add a Seen State Preset

## Context

You are adding a new built-in seen state preset to `@techystuff/herald-core`.
Built-in presets cover storage mechanisms that require no external dependencies.

## Before you start

Read:
1. `.cursor/rules/003-core.mdc`
2. `packages/core/src/types.ts` — `SeenAdapter` interface
3. `packages/core/src/presets/localStorage.ts` — reference implementation
4. `packages/core/src/presets/memory.ts` — minimal reference

## Preset to implement

**Name:** [FILL IN — e.g. indexedDBSeen]
**Storage mechanism:** [FILL IN]
**SSR safe:** [yes/no — if no, document this clearly]

## Files to create

- `packages/core/src/presets/[name].ts`
- `packages/core/tests/presets/[name].test.ts`

## Files to update

- `packages/core/src/index.ts` — add export
- `docs/llms.txt` — add to presets section
- `docs/STORAGE.md` — add recipe

## Implementation checklist

- [ ] Implements `SeenAdapter` interface fully (`get`, `set`, `getAll`, `clear`)
- [ ] SSR-safe (no top-level browser API access)
- [ ] Factory function with options object param
- [ ] JSDoc with `@example`
- [ ] Exported from `packages/core/src/index.ts`

## Test checklist

- [ ] Returns `false` for unseen entry
- [ ] Returns `true` after `set()`
- [ ] `getAll()` returns all seen IDs
- [ ] `clear()` resets all state
- [ ] Does not throw in non-browser environment (SSR safety)
