# Deployment

This guide covers the Herald documentation site on Cloudflare Pages and the `heraldjs.dev` custom domain.

## Current status

| Item | Value |
|---|---|
| Pages project | `herald-docs` |
| Cloudflare account ID | `e6d408ebc85e159e6e22ee963641d342` |
| Production URL | [herald-docs.pages.dev](https://herald-docs.pages.dev) |
| Production branch | `master` |
| Custom domains | `heraldjs.dev`, `www.heraldjs.dev` (pending DNS) |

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

Runs on pushes to `master` when docs-related paths change. It builds core + react, builds the site, then uploads to Cloudflare Pages with `branch: master` (production).

### GitHub secrets

Add these in **Settings → Secrets and variables → Actions**:

| Secret | Value |
|---|---|
| `CF_ACCOUNT_ID` | `e6d408ebc85e159e6e22ee963641d342` |
| `CF_API_TOKEN` | Cloudflare API token with **Account → Cloudflare Pages → Edit** |

Create the token at [Cloudflare API Tokens](https://dash.cloudflare.com/profile/api-tokens) → **Create Token** → use the **Edit Cloudflare Workers** template or a custom token with Pages Edit on this account.

## Custom domain (`heraldjs.dev`)

Custom domains are already attached to the `herald-docs` Pages project. They remain **pending** until DNS exists for `heraldjs.dev`.

### If you register the domain on Cloudflare

1. Register or transfer `heraldjs.dev` to your Cloudflare account
2. In **Workers & Pages → herald-docs → Custom domains**, confirm `heraldjs.dev` and `www.heraldjs.dev` show as active
3. Cloudflare configures DNS automatically when the zone is on the same account

### If the domain is registered elsewhere

1. Add a **CNAME** record for `www` → `herald-docs.pages.dev`
2. For the apex (`heraldjs.dev`), use your registrar's **ALIAS/ANAME** to `herald-docs.pages.dev`, or move DNS to Cloudflare
3. Wait for SSL provisioning (usually a few minutes)

Verify with:

```bash
curl -I https://heraldjs.dev
curl -I https://herald-docs.pages.dev/docs/getting-started
```

SPA routing uses `apps/web/public/_redirects`:

```
/*    /index.html   200
```

## npm packages

Publishing is handled by `.github/workflows/release.yml` via Changesets.

### GitHub secret

| Secret | Purpose |
|---|---|
| `NPM_TOKEN` | Automation token with publish access to `@herald/core` and `@herald/react` |

Optional: `ANTHROPIC_API_KEY` for AI-drafted release entry messages.

### First publish

When ready to ship:

```bash
npm run release:version
git add .
git commit -m "chore(release): version packages for initial publish"
git push origin master
```

> A changeset for the initial public release is in `.changeset/initial-public-release.md`. Do not run `release:version` until you are ready to bump to `0.1.0` and publish.

## Verification checklist

- [x] `https://herald-docs.pages.dev` loads the docs site
- [ ] `https://heraldjs.dev` loads after DNS is configured
- [ ] `/docs/getting-started` and `/changelog` routes work on the custom domain
- [ ] GitHub Actions **Docs** workflow succeeds after secrets are added
- [ ] `npm view @herald/core` returns package metadata after publish
- [ ] `npm view @herald/react` returns package metadata after publish
