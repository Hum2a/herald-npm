# Deployment

This guide covers the Herald documentation site on Cloudflare Pages and the `heraldjs.humza-butt.space` custom domain.

## Current status

| Item | Value |
|---|---|
| Pages project | `herald-docs` |
| Cloudflare account ID | `e6d408ebc85e159e6e22ee963641d342` |
| Production URL | [herald-docs.pages.dev](https://herald-docs.pages.dev) |
| Production branch | `master` |
| Custom domains | `heraldjs.humza-butt.space` (production docs domain since 13 Dec 2026). The old `heraldjs.dev` and `www.heraldjs.dev` bindings are still attached but deactivated. |

The site uses **Direct Upload** (GitHub Actions builds and uploads `apps/web/dist`). There is no staging or preview environment — every deploy targets production on `master`.

## Local deploy

From the repo root:

```bash
# Build and deploy to production (herald-docs.pages.dev)
npm run deploy

# Upload existing dist/ without rebuilding
npm run deploy:only
```

Build only:

```bash
npm run build:web
```

Requires a one-time Cloudflare login: `npx wrangler login` (or `npm exec wrangler login` from `apps/web`).

Project config lives in `apps/web/wrangler.jsonc` (Pages project name) and `apps/web/deploy.env` (Cloudflare account ID).

## CI deploy (GitHub Actions)

Workflow: `.github/workflows/docs.yml`

Runs on pushes to `master` when docs-related paths change. It does not run on pull requests, so there are no preview deployments. It builds core + react, builds the site, then uploads `apps/web/dist` with `cloudflare/wrangler-action@v3`:

```bash
pages deploy apps/web/dist --project-name=herald-docs --branch=master
```

### GitHub secrets

Add these in **Settings → Secrets and variables → Actions**:

| Secret | Value |
|---|---|
| `CF_ACCOUNT_ID` | `e6d408ebc85e159e6e22ee963641d342` |
| `CF_API_TOKEN` | Cloudflare API token with **Account → Cloudflare Pages → Edit** |

Create the token at [Cloudflare API Tokens](https://dash.cloudflare.com/profile/api-tokens) → **Create Custom Token**. Grant **Account → Cloudflare Pages → Edit** on account `e6d408ebc85e159e6e22ee963641d342`. The **Edit Cloudflare Workers** template does not include Pages edit.

## Custom domain (`heraldjs.humza-butt.space`)

On 13 Dec 2026 the docs moved from `heraldjs.dev` (which never had DNS) to `heraldjs.humza-butt.space`, a subdomain of the `humza-butt.space` zone on the same Cloudflare account.

Setup, already done:

1. Add `heraldjs.humza-butt.space` as a custom domain on **Workers & Pages → herald-docs → Custom domains**.
2. Add a proxied **CNAME** record `heraldjs` → `herald-docs.pages.dev` in the `humza-butt.space` zone (Pages reported "CNAME record not set" until this record existed).
3. Wait for the domain to become active and the certificate to be issued.

The old `heraldjs.dev` and `www.heraldjs.dev` custom domains are left attached (deactivated); they are not the docs address any more.

Verify with:

```bash
curl -I https://heraldjs.humza-butt.space
curl -I https://herald-docs.pages.dev/docs/getting-started
```

SPA routing uses `apps/web/public/_redirects`:

```
/*    /index.html   200
```

## npm packages

Publishing `@techystuff/herald-core` and `@techystuff/herald-react`. Full setup: **[NPM-PUBLISH.md](./NPM-PUBLISH.md)**.

### Quick publish (local)

```bash
npm login
npm run playground:install       # optional — test packed tarballs
npm run dev:playground
npm run publish:packages:dry   # verify first
npm run publish:packages       # test, build, publish
```

### CI publish

Workflow: `.github/workflows/release.yml` — `workflow_dispatch` only. It does not run on push to `master`. See the [Releasing](../README.md#releasing) section in the README.

| Secret | Purpose |
|---|---|
| `NPM_TOKEN` | Optional. When set, the workflow passes it as `NODE_AUTH_TOKEN`. Otherwise publish uses npm trusted publishing. |

### First publish checklist

1. Create `@techystuff` org on [npmjs.com](https://www.npmjs.com)
2. `npm login` locally
3. `npm run playground:install && npm run dev:playground` (verify consumer install)
4. `npm run publish:packages:dry`
5. `npm run publish:packages`
6. Add a trusted publisher on each package (README → Releasing). `NPM_TOKEN` is optional.

## Verification checklist

- [x] `https://herald-docs.pages.dev` loads the docs site
- [x] `https://heraldjs.humza-butt.space` loads the docs site (checked 13 Dec 2026)
- [ ] `/docs/getting-started` and `/changelog` routes work on the custom domain
- [ ] GitHub Actions **Docs** workflow succeeds after secrets are added
- [ ] `npm view @techystuff/herald-core` returns package metadata after publish
- [ ] `npm view @techystuff/herald-react` returns package metadata after publish
