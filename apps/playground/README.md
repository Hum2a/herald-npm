# Herald Playground

Consumer-style test app for `@techystuff/herald-core` and `@techystuff/herald-react`.

Unlike `apps/web` (the docs site), this app only imports from the installed package entry points — the same `dist/` files npm publish ships.

## Quick start (workspace link)

Uses the monorepo workspace while developing packages:

```bash
npm run dev:playground
```

Open http://localhost:5190

## Test packed tarballs (recommended before publish)

Builds packages, runs `npm pack`, and installs the `.tgz` files into this app:

```bash
npm run playground:install
npm run dev:playground
```

The UI shows **install mode: packed** when tarball deps are active.

Restore workspace `"*"` links:

```bash
npm run playground:restore
```

## What to check

- Widget opens for each variant (popover, modal, drawer, inline, banner)
- Unread badge and mark-seen behaviour
- Runtime panel shows entry counts and errors
- Dependency panel shows whether you are on workspace, packed, or registry installs
