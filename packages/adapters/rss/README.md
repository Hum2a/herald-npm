# @techystuff/herald-adapter-rss

Fetch updates from an RSS 2.0 feed.

The function is the same one exported from `@techystuff/herald-core`. Use this package when you want a direct dependency on this content source. Core stays zero-dependency; this package depends on core.

## Install

```bash
npm install @techystuff/herald-adapter-rss @techystuff/herald-core
```

## Usage

```ts
import { rssAdapter } from '@techystuff/herald-adapter-rss'
import { herald, memorySeen } from '@techystuff/herald-core'

const updates = herald({
  source: rssAdapter({ url: 'https://example.com/feed.xml' }),
  seen: memorySeen(),
})
```

## License

MIT
