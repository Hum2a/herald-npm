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
