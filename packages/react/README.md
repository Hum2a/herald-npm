# @tehcystuff/react

React hooks and components for Herald update boards.

## Install

```bash
npm install @tehcystuff/react @tehcystuff/core
```

`@tehcystuff/core` is a peer dependency — install both packages.

## Quick start

```tsx
import { HeraldProvider, HeraldWidget } from '@tehcystuff/react'
import { herald, githubReleases, localStorageSeen } from '@tehcystuff/core'

const instance = herald({
  source: githubReleases({ repo: 'your-org/your-repo' }),
  seen: localStorageSeen(),
})

export function App() {
  return (
    <HeraldProvider herald={instance}>
      <HeraldWidget />
    </HeraldProvider>
  )
}
```

## Documentation

Full docs: [heraldjs.dev](https://heraldjs.dev)

## License

MIT
