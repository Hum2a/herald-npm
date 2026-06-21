# Herald

Framework-agnostic "What's New" and update boards for any JavaScript application.

```ts
import { herald, githubReleases } from '@herald/core'

const h = herald({
  source: githubReleases({ repo: 'your-org/your-repo' }),
})

const unread = await h.getUnread()
```

## Packages

| Package | Description |
|---|---|
| [`@herald/core`](./packages/core) | Zero-dependency core logic |
| [`@herald/react`](./packages/react) | React hooks and components |
| [`@herald/vue`](./packages/vue) | Vue composables and components |
| [`@herald/svelte`](./packages/svelte) | Svelte stores and components |

## Documentation

Full documentation at [heraldjs.dev](https://heraldjs.dev) *(coming soon)*

## Contributing

See [CONTRIBUTING.md](./docs/CONTRIBUTING.md)

## License

MIT
