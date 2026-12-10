# @techystuff/herald-adapter-atom

Fetch updates from an Atom syndication feed.

The function is the same one exported from `@techystuff/herald-core`. Use this package when you want a direct dependency on this content source. Core stays zero-dependency; this package depends on core.

## Install

```bash
npm install @techystuff/herald-adapter-atom @techystuff/herald-core
```

## Usage

```ts
import { atomAdapter } from '@techystuff/herald-adapter-atom'
import { herald, memorySeen } from '@techystuff/herald-core'

const updates = herald({
  source: atomAdapter({ url: 'https://example.com/feed.atom' }),
  seen: memorySeen(),
})
```

## License

MIT
