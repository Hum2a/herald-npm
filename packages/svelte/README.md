# @techystuff/herald-svelte

Svelte 5 stores and components for Herald update boards.

- **npm:** [@techystuff/herald-svelte](https://www.npmjs.com/package/@techystuff/herald-svelte)
- **Source:** [github.com/Hum2a/herald-npm](https://github.com/Hum2a/herald-npm/tree/master/packages/svelte)
- **Docs:** [heraldjs.humza-butt.space/docs/svelte](https://heraldjs.humza-butt.space/docs/svelte)

This package is ESM-only. Svelte components compile to ESM, so there is no `require()` entry. Use it from Vite or SvelteKit. Node's native loader does not import `.svelte` files.

## Install

```bash
npm install @techystuff/herald-svelte @techystuff/herald-core
```

`svelte` 5 or newer is a peer dependency.

## Quick start

```svelte
<script lang="ts">
  import { HeraldProvider, HeraldWidget } from '@techystuff/herald-svelte'
  import { githubReleases, localStorageSeen } from '@techystuff/herald-core'

  const config = {
    source: githubReleases({ repo: 'your-org/your-repo' }),
    seen: localStorageSeen(),
  }
</script>

<HeraldProvider {config}>
  <HeraldWidget variant="popover" />
</HeraldProvider>
```

`HeraldProvider` calls `herald(config)` once. Remount it to point at a different source.

## Exports

- `HeraldProvider`, `HeraldWidget` — drop-in UI
- `useHerald()` — headless store API for custom components
- `heraldStore(config)` — the same state outside the component tree. Call `destroy()` when you are done
- `HeraldRoot`, `HeraldTrigger`, `HeraldPanel`, `HeraldItem`, `useHeraldUi()` — composition primitives

Components are unstyled. Target the same `data-herald-*` attributes documented for React.

## License

MIT
