# Prompt Kit 02 — Implement a New Adapter

## Context

You are adding a new content source adapter to `@techystuff/herald-core`.

## Before you start

Read:
1. `.cursor/rules/003-core.mdc`
2. `.cursor/rules/004-adapters.mdc`
3. `.cursor/rules/006-testing.mdc`
4. `docs/ADAPTERS.md`
5. `packages/core/src/types.ts` — know the `HeraldAdapter` and `HeraldEntry` interfaces
6. `packages/core/src/adapters/github-releases.ts` — reference implementation

## Adapter to implement

**Name:** [FILL IN]
**Source API:** [FILL IN — link to API docs]
**Auth required:** [yes/no]

## Files to create

- `packages/core/src/adapters/[name].ts`
- `packages/core/tests/adapters/[name].test.ts`

## Files to update

- `packages/core/src/index.ts` — add export
- `docs/ADAPTERS.md` — add entry to the table
- `docs/llms.txt` — add to built-in adapters section
- `apps/web/src/pages/docs/adapters/[name].tsx` — add docs page

## Implementation checklist

- [ ] Factory function pattern: `export function myAdapter(config): HeraldAdapter`
- [ ] `name` property set on returned object
- [ ] All responses mapped to `HeraldEntry[]`
- [ ] All `date` fields converted to `Date` objects
- [ ] Network errors throw `HeraldAdapterError`
- [ ] Non-ok HTTP responses throw `HeraldAdapterError`
- [ ] Empty responses return `[]`, never throw
- [ ] Malformed data handled gracefully
- [ ] JSDoc with `@example` on the factory function
- [ ] Exported from `packages/core/src/index.ts`

## Test checklist (minimum 4 cases)

- [ ] Success — correct `HeraldEntry[]` shape
- [ ] Empty — returns `[]`
- [ ] Network error — throws `HeraldAdapterError`
- [ ] Malformed/unexpected data — throws or returns `[]` gracefully
