# @techystuff/herald-core

Framework-agnostic core for Herald — "What's New" and update boards for any JavaScript application.

- **npm:** [@techystuff/herald-core](https://www.npmjs.com/package/@techystuff/herald-core)
- **Source:** [github.com/Hum2a/herald-npm](https://github.com/Hum2a/herald-npm/tree/master/packages/core)
- **Docs:** [heraldjs.humza-butt.space](https://heraldjs.humza-butt.space)

## Install

```bash
npm install @techystuff/herald-core
```

## Quick start

```ts
import { herald, githubReleases, localStorageSeen } from '@techystuff/herald-core'

const h = herald({
  source: githubReleases({ repo: 'your-org/your-repo' }),
  seen: localStorageSeen(), // optional — defaults to localStorageSeen()
})

const unread = await h.getUnread()
```

## Exports

**Core:** `herald()`, `HeraldAdapterError`, `HeraldConfigError`

**Types:** `HeraldEntry`, `HeraldAdapter`, `SeenAdapter`, `HeraldConfig`, `HeraldInstance`

**Adapters:** `jsonAdapter`, `githubReleases`, `rssAdapter`, `atomAdapter`

**Seen presets:** `localStorageSeen`, `indexedDBSeen`, `memorySeen`

## Documentation

Full docs: [heraldjs.humza-butt.space](https://heraldjs.humza-butt.space)

## License

MIT
