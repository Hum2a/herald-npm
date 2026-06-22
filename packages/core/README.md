# @tehcystuff/core

Framework-agnostic core for Herald — "What's New" and update boards for any JavaScript application.

## Install

```bash
npm install @tehcystuff/core
```

## Quick start

```ts
import { herald, githubReleases, localStorageSeen } from '@tehcystuff/core'

const h = herald({
  source: githubReleases({ repo: 'your-org/your-repo' }),
  seen: localStorageSeen(),
})

const unread = await h.getUnread()
```

## Documentation

Full docs: [heraldjs.dev](https://heraldjs.dev)

## License

MIT
