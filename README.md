# Herald

Framework-agnostic "What's New" and update boards for any JavaScript application.

[![CI](https://github.com/Hum2a/herald-npm/actions/workflows/ci.yml/badge.svg)](https://github.com/Hum2a/herald-npm/actions/workflows/ci.yml)
[![npm @techystuff/herald-core](https://img.shields.io/npm/v/@techystuff/herald-core?label=herald-core)](https://www.npmjs.com/package/@techystuff/herald-core)
[![npm @techystuff/herald-react](https://img.shields.io/npm/v/@techystuff/herald-react?label=herald-react)](https://www.npmjs.com/package/@techystuff/herald-react)

**Source:** [github.com/Hum2a/herald-npm](https://github.com/Hum2a/herald-npm) · **Docs:** [heraldjs.humza-butt.space](https://heraldjs.humza-butt.space)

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
import { githubReleases, localStorageSeen } from '@techystuff/herald-core'

export function App() {
  return (
    <HeraldProvider config={{
      source: githubReleases({ repo: 'your-org/your-repo' }),
      seen: localStorageSeen(),
    }}>
      <HeraldWidget variant="popover" />
    </HeraldProvider>
  )
}
```

## Packages

| Package | npm | Description |
|---|---|---|
| [`@techystuff/herald-core`](https://www.npmjs.com/package/@techystuff/herald-core) | [packages/core](./packages/core) | Zero-dependency core, adapters, and seen presets |
| [`@techystuff/herald-react`](https://www.npmjs.com/package/@techystuff/herald-react) | [packages/react](./packages/react) | React hooks and components |
| [`@techystuff/herald-vue`](https://www.npmjs.com/package/@techystuff/herald-vue) | [packages/vue](./packages/vue) | Vue 3 composables and components |
| [`@techystuff/herald-svelte`](https://www.npmjs.com/package/@techystuff/herald-svelte) | [packages/svelte](./packages/svelte) | Svelte 5 stores and components |
| [`@techystuff/herald-adapter-json`](https://www.npmjs.com/package/@techystuff/herald-adapter-json) | [packages/adapters/json](./packages/adapters/json) | `jsonAdapter` (also on core) |
| [`@techystuff/herald-adapter-github`](https://www.npmjs.com/package/@techystuff/herald-adapter-github) | [packages/adapters/github-releases](./packages/adapters/github-releases) | `githubReleases` (also on core) |
| [`@techystuff/herald-adapter-rss`](https://www.npmjs.com/package/@techystuff/herald-adapter-rss) | [packages/adapters/rss](./packages/adapters/rss) | `rssAdapter` (also on core) |
| [`@techystuff/herald-adapter-atom`](https://www.npmjs.com/package/@techystuff/herald-adapter-atom) | [packages/adapters/atom](./packages/adapters/atom) | `atomAdapter` (also on core) |

Published under the [`@techystuff`](https://www.npmjs.com/org/techystuff) npm org. Each package links back to this repo on its npm page via `repository` metadata in `package.json`.

## Documentation

Full documentation at **[heraldjs.humza-butt.space](https://heraldjs.humza-butt.space)**

- [Getting started](https://heraldjs.humza-butt.space/docs/getting-started)
- [Adapters](https://heraldjs.humza-butt.space/docs/adapters)
- [Seen state recipes](https://heraldjs.humza-butt.space/docs/seen-state)
- [Styling](https://heraldjs.humza-butt.space/docs/styling)
- [API reference](https://heraldjs.humza-butt.space/docs/api-reference)
- [Changelog](https://heraldjs.humza-butt.space/changelog)

Contributor guides in this repo: [CONTRIBUTING.md](./docs/CONTRIBUTING.md), [PLAYGROUND.md](./docs/PLAYGROUND.md), [SCRIPTS.md](./docs/SCRIPTS.md)

## Development

```bash
npm run dev              # docs site (http://localhost:5173)
npm run dev:playground   # consumer test app (http://localhost:5190)
npm run build
npm test
```

## Contributing

See [CONTRIBUTING.md](./docs/CONTRIBUTING.md)

## Releasing

Humza publishes from GitHub Actions. Open **Actions → [Release](https://github.com/Hum2a/herald-npm/actions/workflows/release.yml) → Run workflow** on `master`. Pick the package and the bump (`patch`, `minor`, or `major`; `patch` is the default). Leave **dry run** off to publish. A dry run still bumps, checks npm, builds, tests, and lints, and then stops before publish and push.

`all` releases these five packages, core first. The workflow bumps only the packages you picked, updates a Herald dependency range when the new version falls outside it, publishes with provenance, pushes the version commit and tags such as `herald-core@0.1.1` to `master`, and opens a GitHub Release for each tag.

### Trusted publishing

Do this once on npmjs.com for **each** package below. Open the package, then **Settings → Trusted publisher → GitHub Actions**:

| Field | Value |
|---|---|
| Organization or user | `Hum2a` |
| Repository | `herald-npm` |
| Workflow filename | `release.yml` |
| Environment | leave empty |

Enter `release.yml` only, not the `.github/workflows/` path. Allow direct `npm publish` (not only staged publishing).

- `@techystuff/herald-core`
- `@techystuff/herald-react`
- `@techystuff/herald-adapter-json`
- `@techystuff/herald-adapter-rss`
- `@techystuff/herald-adapter-github`

If the `NPM_TOKEN` repository secret exists, the workflow passes it as `NODE_AUTH_TOKEN`. When it does not, publish uses this trusted publisher (OIDC).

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
npm run publish:packages      # publish the versions already committed (local; does not bump)
```

## License

MIT — see [LICENSE](./LICENSE)
