# @techystuff/herald-adapter-github

Fetch published GitHub releases. Drafts and prereleases are skipped.

The function is the same one exported from `@techystuff/herald-core`. Use this package when you want a direct dependency on this content source. Core stays zero-dependency; this package depends on core.

## Install

```bash
npm install @techystuff/herald-adapter-github @techystuff/herald-core
```

## Usage

```ts
import { githubReleases } from '@techystuff/herald-adapter-github'
import { herald, memorySeen } from '@techystuff/herald-core'

const updates = herald({
  source: githubReleases({ repo: 'acme/app' }),
  seen: memorySeen(),
})
```

## License

MIT
