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
