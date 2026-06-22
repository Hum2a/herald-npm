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
