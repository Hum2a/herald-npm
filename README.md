# Herald

Framework-agnostic "What's New" and update boards for any JavaScript application.

[![CI](https://github.com/Hum2a/herald-npm/actions/workflows/ci.yml/badge.svg)](https://github.com/Hum2a/herald-npm/actions/workflows/ci.yml)

## Install

```bash
npm install @herald/core
```

React bindings:

```bash
npm install @herald/core @herald/react
```

## Quick start

```ts
import { herald, githubReleases, localStorageSeen } from '@herald/core'

const h = herald({
  source: githubReleases({ repo: 'your-org/your-repo' }),
  seen: localStorageSeen(),
})

const unread = await h.getUnread()
```

React widget:

```tsx
import { HeraldProvider, HeraldWidget } from '@herald/react'

<HeraldProvider herald={h}>
  <HeraldWidget />
</HeraldProvider>
```

## Packages

| Package | Status | Description |
|---|---|---|
| [`@herald/core`](./packages/core) | Ready | Zero-dependency core logic |
| [`@herald/react`](./packages/react) | Ready | React hooks and components |
| [`@herald/vue`](./packages/vue) | Coming soon | Vue composables and components |
| [`@herald/svelte`](./packages/svelte) | Coming soon | Svelte stores and components |

## Documentation

Full documentation at **[heraldjs.dev](https://heraldjs.dev)**

- [Getting started](https://heraldjs.dev/docs/getting-started)
- [Adapters](https://heraldjs.dev/docs/adapters)
- [Seen state recipes](https://heraldjs.dev/docs/seen-state)
- [API reference](https://heraldjs.dev/docs/api-reference)
- [Changelog](https://heraldjs.dev/changelog)

## Contributing

See [CONTRIBUTING.md](./docs/CONTRIBUTING.md)

## Deployment

See [DEPLOYMENT.md](./docs/DEPLOYMENT.md) for Cloudflare Pages and npm publish setup.

See [RELEASE.md](./docs/RELEASE.md) for version tagging and npm release commands.

```bash
npm run deploy        # build + deploy docs site to production
npm run deploy:only   # deploy without rebuilding
npm run release:current
npm run release:patch # bump, tag, push (see RELEASE.md)
```

## License

MIT — see [LICENSE](./LICENSE)
