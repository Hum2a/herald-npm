# Prompt Kit 03 — Implement React Wrapper

## Context

You are implementing or extending the `@techystuff/herald-react` package.

## Before you start

Read:
1. `.cursor/rules/005-framework-wrappers.mdc`
2. `.cursor/rules/006-testing.mdc`
3. `packages/core/src/types.ts`
4. `packages/react/src/` — existing implementation

## Key rules

- The wrapper is thin — no business logic, only React glue
- `useHerald()` must throw a clear error if used outside `<HeraldProvider>`
- All component DOM elements use `data-herald-*` attributes
- The `variant` prop controls display mode via `data-variant` attribute
- `HeraldWidget` works with zero props — maximally ergonomic

## Files

- `packages/react/src/useHerald.ts` — hook
- `packages/react/src/HeraldProvider.tsx` — context provider
- `packages/react/src/HeraldWidget.tsx` — drop-in component
- `packages/react/src/types.ts` — prop types
- `packages/react/src/index.ts` — public exports
- `packages/react/tests/` — tests

## Test checklist

- [ ] `useHerald` returns correct initial state (loading, no entries)
- [ ] `useHerald` returns entries after load
- [ ] `unreadCount` decrements after `markSeen`
- [ ] `markAllSeen` sets unreadCount to 0
- [ ] `useHerald` outside provider throws with helpful message
- [ ] `HeraldWidget` renders trigger button
- [ ] `HeraldWidget` renders panel on trigger click
- [ ] `HeraldWidget` shows unread badge when unreadCount > 0
