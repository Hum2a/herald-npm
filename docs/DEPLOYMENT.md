# Deployment

This guide covers deploying the Herald documentation site to Cloudflare Pages and wiring the `heraldjs.dev` domain.

## Documentation site (Cloudflare Pages)

The site lives in `apps/web` and deploys automatically via `.github/workflows/docs.yml` on pushes to `master` that touch docs-related paths.

### 1. Create a Cloudflare Pages project

1. Log in to the [Cloudflare dashboard](https://dash.cloudflare.com)
2. Go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
3. Select the `Hum2a/herald-npm` repository
4. Configure the build:
   - **Production branch:** `master`
   - **Build command:** `npm ci && npm run build -w @herald/core -w @herald/react && npm run build --workspace=apps/web`
   - **Build output directory:** `apps/web/dist`
   - **Root directory:** `/` (repository root)

Alternatively, use the GitHub Action already in this repo (recommended). Create an empty Pages project named `herald-docs` and let the workflow upload artifacts.

### 2. Add GitHub secrets

In the GitHub repository settings (**Settings → Secrets and variables → Actions**), add:

| Secret | Where to find it |
|---|---|
| `CF_API_TOKEN` | Cloudflare dashboard → My Profile → API Tokens → Create token with **Cloudflare Pages — Edit** permission |
| `CF_ACCOUNT_ID` | Cloudflare dashboard → any zone → right sidebar under **API** |

### 3. Trigger a deploy

Push to `master`. The **Docs** workflow builds `@herald/core`, `@herald/react`, and `apps/web`, then deploys `apps/web/dist` to the `herald-docs` Pages project.

### 4. Custom domain (`heraldjs.dev`)

1. In Cloudflare Pages → `herald-docs` → **Custom domains**
2. Add `heraldjs.dev` and `www.heraldjs.dev`
3. If the domain is on Cloudflare DNS, records are configured automatically
4. If the domain is registered elsewhere, follow Cloudflare's DNS instructions to point to Pages

SPA routing is handled by `apps/web/public/_redirects`:

```
/*    /index.html   200
```

## npm packages

Publishing is handled by `.github/workflows/release.yml` via Changesets.

### 1. npm organization

Create the `@herald` scope on [npmjs.com](https://www.npmjs.com) (Organizations → Create).

### 2. Add GitHub secret

| Secret | Purpose |
|---|---|
| `NPM_TOKEN` | Automation token with publish access to `@herald/core` and `@herald/react` |

Optional: `ANTHROPIC_API_KEY` for AI-drafted release entry messages in the release workflow.

### 3. Publish the first release

When ready to ship:

```bash
# Version bump (consumes changesets — do not run until launch)
npm run release:version

# Commit, push to master, and let CI publish
git add .
git commit -m "chore(release): version packages for initial publish"
git push
```

The release workflow runs `changeset publish` and commits changelog artifacts.

> **Note:** A changeset for the initial public release is already in `.changeset/initial-public-release.md`. Do not run `release:version` until you are ready to bump to `0.1.0` and publish.

## Verification checklist

- [ ] `https://heraldjs.dev` loads the docs site
- [ ] `/docs/getting-started` and `/changelog` routes work (SPA redirects)
- [ ] GitHub header link points to `https://github.com/Hum2a/herald-npm`
- [ ] `npm view @herald/core` returns package metadata after publish
- [ ] `npm view @herald/react` returns package metadata after publish
