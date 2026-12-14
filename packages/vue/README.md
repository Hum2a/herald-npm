# @techystuff/herald-vue

Vue 3 composables and components for Herald update boards.

- **npm:** [@techystuff/herald-vue](https://www.npmjs.com/package/@techystuff/herald-vue)
- **Source:** [github.com/Hum2a/herald-npm](https://github.com/Hum2a/herald-npm/tree/master/packages/vue)
- **Docs:** [heraldjs.humza-butt.space/docs/vue](https://heraldjs.humza-butt.space/docs/vue)

## Install

```bash
npm install @techystuff/herald-vue @techystuff/herald-core
```

`vue` 3.2 or newer is a peer dependency.

## Quick start

```vue
<script setup lang="ts">
import { HeraldProvider, HeraldWidget } from '@techystuff/herald-vue'
import { githubReleases, localStorageSeen } from '@techystuff/herald-core'

const config = {
  source: githubReleases({ repo: 'your-org/your-repo' }),
  seen: localStorageSeen(),
}
</script>

<template>
  <HeraldProvider :config="config">
    <HeraldWidget variant="popover" />
  </HeraldProvider>
</template>
```

`HeraldProvider` accepts a `config` object and calls `herald(config)` once. Remount the provider to point it at a different source.

## Exports

- `HeraldProvider`, `HeraldWidget` — drop-in UI
- `useHerald()` — headless composable. Returned fields are Vue refs
- `HeraldRoot`, `HeraldTrigger`, `HeraldPanel`, `HeraldItem`, `useHeraldUi()` — composition primitives

Components are unstyled. Target the same `data-herald-*` attributes documented for React.

## License

MIT
