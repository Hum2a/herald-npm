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
import type { HeraldAdapter, HeraldEntry } from '@techystuff/core'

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
import { HeraldAdapterError } from '@techystuff/core'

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
| `jsonAdapter` | `@techystuff/core` | Static JSON array or URL |
| `githubReleases` | `@techystuff/core` | GitHub Releases API |
| `rssAdapter` | `@techystuff/core` | Any RSS feed |
| `atomAdapter` | `@techystuff/core` | Any Atom syndication feed |
