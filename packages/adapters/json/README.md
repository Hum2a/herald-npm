# @techystuff/herald-adapter-json

Read updates from an inline array or a JSON URL.

The function is the same one exported from `@techystuff/herald-core`. Use this package when you want a direct dependency on this content source. Core stays zero-dependency; this package depends on core.

## Install

```bash
npm install @techystuff/herald-adapter-json @techystuff/herald-core
```

## Usage

```ts
import { jsonAdapter } from '@techystuff/herald-adapter-json'
import { herald, memorySeen } from '@techystuff/herald-core'

const updates = herald({
  source: jsonAdapter({ entries: [{ id: '1', title: 'Hello', body: 'World', date: '2026-01-01' }] }),
  seen: memorySeen(),
})
```

## License

MIT
