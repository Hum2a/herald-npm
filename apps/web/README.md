# Herald docs site

Documentation and marketing site for Herald, deployed to [heraldjs.humza-butt.space](https://heraldjs.humza-butt.space) via Cloudflare Pages.

## Local development

```bash
# From repo root
npm run dev

# Or directly
npm run dev -w web
```

Open http://localhost:5173

On Windows, use the workspace script above — Turbo may not run persistent dev tasks reliably.

## Build

```bash
npm run build:web
# or
npm run build -w @techystuff/herald-core -w @techystuff/herald-react && npm run build -w web
```

`prebuild` copies release JSON from `packages/core/src/releases/` into `public/releases/` for the changelog widget.

## Deploy

```bash
npm run deploy        # build + upload to Cloudflare Pages
npm run deploy:only   # upload existing dist/
```

Requires `wrangler login` once. Config: `wrangler.jsonc`, `deploy.env`.

See [docs/DEPLOYMENT.md](../../docs/DEPLOYMENT.md).

## Structure

| Path | Purpose |
|---|---|
| `src/pages/docs/` | Documentation routes |
| `src/pages/examples/` | Live widget demos |
| `src/components/` | Layout, nav, code blocks |
| `public/releases/` | Generated release JSON (from core package) |

Source docs also live in `docs/` at the repo root (`llms.txt`, `ADAPTERS.md`, etc.).

## Consumer testing

For testing installed packages as a downstream app, use **`apps/playground`** — not this site. See [docs/PLAYGROUND.md](../../docs/PLAYGROUND.md).
