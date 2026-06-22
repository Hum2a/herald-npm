# Herald

Framework-agnostic "What's New" and update boards for any JavaScript application.

[![CI](https://github.com/Hum2a/herald-npm/actions/workflows/ci.yml/badge.svg)](https://github.com/Hum2a/herald-npm/actions/workflows/ci.yml)

## Install

```bash
npm install @techystuff/herald-core
```

React bindings:

```bash
npm install @techystuff/herald-core @techystuff/herald-react
```

## Quick start

```ts
import { herald, githubReleases, localStorageSeen } from '@techystuff/herald-core'

const h = herald({
  source: githubReleases({ repo: 'your-org/your-repo' }),
  seen: localStorageSeen(),
})

const unread = await h.getUnread()
```

React widget:

```tsx
import { HeraldProvider, HeraldWidget } from '@techystuff/herald-react'

<HeraldProvider herald={h}>
  <HeraldWidget />
</HeraldProvider>
```

## Packages

| Package | Status | Description |
|---|---|---|
| [`@techystuff/herald-core`](./packages/core) | Ready | Zero-dependency core logic |
| [`@techystuff/herald-react`](./packages/react) | Ready | React hooks and components |
| [`@techystuff/herald-vue`](./packages/vue) | Coming soon | Vue composables and components |
| [`@techystuff/herald-svelte`](./packages/svelte) | Coming soon | Svelte stores and components |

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

See [NPM-PUBLISH.md](./docs/NPM-PUBLISH.md) for npm org, login, and publish commands.
See [RELEASE.md](./docs/RELEASE.md) for version tagging.

```bash
npm run deploy        # build + deploy docs site to production
npm run deploy:only   # deploy without rebuilding
npm run dev:playground          # consumer test app (http://localhost:5190)
npm run playground:install        # install packed tarballs into playground
npm run publish:packages:dry  # verify npm publish
npm run publish:packages      # publish @techystuff/herald-core + @techystuff/herald-react
```

## License

MIT — see [LICENSE](./LICENSE)
