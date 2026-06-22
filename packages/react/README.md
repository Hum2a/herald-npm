# @techystuff/herald-react

React hooks and components for Herald update boards.

## Install

```bash
npm install @techystuff/herald-react @techystuff/herald-core
```

`@techystuff/herald-core` is a peer dependency — install both packages.

## Quick start

```tsx
import { HeraldProvider, HeraldWidget } from '@techystuff/herald-react'
import { herald, githubReleases, localStorageSeen } from '@techystuff/herald-core'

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
