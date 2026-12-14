# @techystuff/herald-react

React hooks and components for Herald update boards.

- **npm:** [@techystuff/herald-react](https://www.npmjs.com/package/@techystuff/herald-react)
- **Source:** [github.com/Hum2a/herald-npm](https://github.com/Hum2a/herald-npm/tree/master/packages/react)
- **Docs:** [heraldjs.humza-butt.space](https://heraldjs.humza-butt.space)

## Install

```bash
npm install @techystuff/herald-react @techystuff/herald-core
```

Install both packages — `@techystuff/herald-core` is a runtime dependency of the React package.

## Quick start

```tsx
import { HeraldProvider, HeraldWidget } from '@techystuff/herald-react'
import { githubReleases, localStorageSeen } from '@techystuff/herald-core'

export function App() {
  return (
    <HeraldProvider config={{
      source: githubReleases({ repo: 'your-org/your-repo' }),
      seen: localStorageSeen(),
    }}>
      <HeraldWidget variant="popover" />
    </HeraldProvider>
  )
}
```

`HeraldProvider` accepts a `config` object and calls `herald(config)` internally — you do not pass a pre-built instance.

## Exports

- `HeraldProvider`, `HeraldWidget` — drop-in UI
- `useHerald()` — headless hook for custom UI
- `HeraldRoot`, `HeraldTrigger`, `HeraldPanel`, `HeraldItem`, `useHeraldUi()` — composition primitives

## Documentation

Full docs: [heraldjs.humza-butt.space](https://heraldjs.humza-butt.space)

## License

MIT
