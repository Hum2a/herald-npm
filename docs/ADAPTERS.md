# Writing a Custom Adapter

Any object that implements `HeraldAdapter` is a valid Herald content source.

```ts
interface HeraldAdapter {
  name?: string
  fetch(): Promise<HeraldEntry[]>
}
```

## Minimal example

```ts
import type { HeraldAdapter, HeraldEntry } from '@techystuff/herald-core'

export function myAdapter(): HeraldAdapter {
  return {
    name: 'my-adapter',
    async fetch(): Promise<HeraldEntry[]> {
      const data = await myApi.getChangelog()
      return data.map(item => ({
        id: item.slug,
        title: item.title,
        body: item.content,
        date: new Date(item.publishedAt),
      }))
    },
  }
}
```

## Error handling

Throw `HeraldAdapterError` on fetch failures. This allows Herald to surface
useful error messages to the consumer.

```ts
import { HeraldAdapterError } from '@techystuff/herald-core'

try {
  const res = await fetch(url)
  if (!res.ok) throw new HeraldAdapterError(`Returned ${res.status}`, 'my-adapter')
} catch (err) {
  throw new HeraldAdapterError('Network error', 'my-adapter', err)
}
```

## Built-in adapters

| Adapter | Import | Source |
|---|---|---|
| `jsonAdapter` | `@techystuff/herald-core` | Static JSON array or URL |
| `githubReleases` | `@techystuff/herald-core` | GitHub Releases API |
| `rssAdapter` | `@techystuff/herald-core` | Any RSS feed |
| `atomAdapter` | `@techystuff/herald-core` | Any Atom syndication feed |

See the [docs site adapter pages](https://heraldjs.humza-butt.space/docs/adapters) for options and examples per adapter.

Custom adapters: implement `HeraldAdapter` with a `fetch()` method — see the minimal example above.
