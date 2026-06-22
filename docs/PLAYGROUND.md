# Playground app

`apps/playground` is a **consumer-style test app** separate from the docs site (`apps/web`). It imports only from published package entry points — the same `dist/` files npm ships.

## Why it exists

- Verify `@techystuff/herald-core` and `@techystuff/herald-react` behave like a downstream app would
- Test packed tarballs before publish (same bytes as `npm install`)
- Exercise widget variants, seen state, and runtime hooks in isolation

## Commands

```bash
# Workspace link (day-to-day development)
npm run dev:playground
# → http://localhost:5190

# Install from npm pack tarballs (pre-publish verification)
npm run playground:install
npm run dev:playground

# Restore workspace "*" dependencies
npm run playground:restore
```

## Install modes

The playground UI shows which mode is active:

| Mode | `package.json` dependency | When to use |
|---|---|---|
| **workspace** | `"*"` | Fast iteration while editing packages |
| **packed** | `file:./vendor/*.tgz` | Before `npm run publish:packages` |
| **registry** | `"^0.0.x"` | After publishing, to test live npm versions |

## Recommended pre-publish flow

```bash
npm run build -w @techystuff/herald-core -w @techystuff/herald-react
npm run playground:install
npm run dev:playground
# manually test variants, mark-seen, refetch
npm run publish:packages:dry
npm run publish:packages
```

See also [NPM-PUBLISH.md](./NPM-PUBLISH.md) and [RELEASE.md](./RELEASE.md).
