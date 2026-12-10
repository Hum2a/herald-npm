# npm publish setup

Guide for publishing Herald to the public npm registry. Version **0.1.0** is already set in every publishable `package.json`. Do not run `changeset version` or `npm run release:minor` before this publish — either command would bump past 0.1.0.

## Packages

| Package | Role |
|---|---|
| `@techystuff/herald-core` | Framework-agnostic core. Publish first |
| `@techystuff/herald-adapter-json` | Re-export of `jsonAdapter` |
| `@techystuff/herald-adapter-github` | Re-export of `githubReleases` |
| `@techystuff/herald-adapter-rss` | Re-export of `rssAdapter` |
| `@techystuff/herald-adapter-atom` | Re-export of `atomAdapter` |
| `@techystuff/herald-react` | React hooks and components |
| `@techystuff/herald-vue` | Vue 3 composables and components |
| `@techystuff/herald-svelte` | Svelte 5 stores and components (ESM only) |

`npm run publish:packages` publishes that list in order. Adapters and framework packages depend on core, so core has to be on the registry before the rest.

## One-time setup

### 1. Create the `@techystuff` scope on npm

1. Sign in at [npmjs.com](https://www.npmjs.com)
2. Create an **organization** named `techystuff` (produces the `@techystuff` scope)
   - Free tier is fine for open-source packages
3. Add your npm user as an owner of the org

If the `@techystuff` scope is already taken, choose an alternative scope and update package names in `packages/*/package.json`.

## GitHub ↔ npm linking

Each publishable package includes metadata so npm links back to this repo:

```json
{
  "repository": {
    "type": "git",
    "url": "git+https://github.com/Hum2a/herald-npm.git",
    "directory": "packages/core"
  },
  "bugs": "https://github.com/Hum2a/herald-npm/issues",
  "homepage": "https://heraldjs.dev"
}
```

After publish, npm shows **Repository → github.com/Hum2a/herald-npm** on each package page. The `directory` field points npm to the correct monorepo subfolder.

Verify:

```bash
npm view @techystuff/herald-core repository
npm view @techystuff/herald-react repository
```

### Trusted publishing (optional)

For a verified **Provenance** badge linking CI to npm:

1. On [npmjs.com](https://www.npmjs.com) → **@techystuff** org → **Trusted Publishers**
2. Add **GitHub Actions** publisher:
   - Repository: `Hum2a/herald-npm`
   - Workflow: `release.yml`
   - Environment: (leave empty for default)
3. CI sets `NPM_CONFIG_PROVENANCE=true` (already configured in `.github/workflows/release.yml`)

Local publishes from your machine will not show provenance — only CI publishes do. Provenance is enabled via `NPM_CONFIG_PROVENANCE=true` in `.github/workflows/release.yml`, not in `package.json` (local `npm publish` fails if `publishConfig.provenance` is set).

### 2. Log in locally

```bash
npm login
npm whoami
```

Use a user account that has **publish** access to the `@techystuff` org.

### 3. GitHub Actions secret (CI publish)

For automated publishes via `.github/workflows/release.yml`:

1. Go to [npm Access Tokens](https://www.npmjs.com/settings/~your-user/tokens)
2. Create an **Automation** token (or Granular token with publish on `@techystuff/*`)
3. Add it to GitHub → **Settings → Secrets → Actions** as `NPM_TOKEN`

Optional: `ANTHROPIC_API_KEY` for AI-drafted release entry messages in CI.

## Publish from your terminal

### Dry run (recommended first)

```bash
npm run publish:packages:dry
```

Runs tests, builds every publishable package, then `npm publish --dry-run` for each. Nothing is uploaded.

### Publish

```bash
npm run publish:packages
```

This will:

1. Verify every package in `scripts/publishable-packages.json` is the same version
2. Confirm you are logged in to npm. If the account has 2FA, `npm publish` prompts for an OTP. In a non-interactive shell, set `NPM_OTP` or pass `--otp=123456`
3. Test each package, core first
4. Build each package, core first
5. Publish **core**, then the four adapter packages, then **react**, **vue**, and **svelte**

Trusted publishing (provenance) is the GitHub Actions **Release** workflow, which is `workflow_dispatch` only. It sets `NPM_CONFIG_PROVENANCE=true`. Merging to `master` does not publish and does not deploy docs from that workflow. The docs workflow is separate and still deploys `apps/web` on pushes to `master`.

### Skip tests (faster)

```bash
node scripts/publish-packages.mjs --skip-tests
```

### Combined with version tag

```bash
npm run release:package:dry   # bump + dry-run publish flow
npm run release:package       # patch bump, tag, push, publish
```

See [RELEASE.md](./RELEASE.md) for full tagging options.

## Changesets (CI alternative)

For PR-based releases:

```bash
npm run release              # add a changeset in .changeset/
# merge PR → release.yml publishes via changesets/action
```

Core and react are **linked** in `.changeset/config.json` — they always bump together.

## Verify after publish

```bash
npm view @techystuff/herald-core version
npm view @techystuff/herald-react version
npm view @techystuff/herald-vue version
npm view @techystuff/herald-svelte version
npm view @techystuff/herald-adapter-github version
```

Install in a fresh project:

```bash
npm install @techystuff/herald-core @techystuff/herald-react
```

### Verify with the playground app

Before publishing, test the exact tarball contents a consumer receives:

```bash
npm run playground:install
npm run dev:playground
```

See [PLAYGROUND.md](./PLAYGROUND.md).

## Troubleshooting

| Error | Fix |
|---|---|
| `401 Unauthorized` | Run `npm login` or check token expiry |
| `404 Not Found` on `PUT @techystuff/herald-core` | Re-run `npm logout` then `npm login`; or use an [Automation token](https://www.npmjs.com/settings/tokens). Confirm `npm org ls techystuff` shows `owner`. Verify email on npm profile. |
| `EOTP` / 2FA prompt | Use a fresh code from your authenticator (not a placeholder). **PowerShell:** `$env:NPM_OTP="123789"; npm run publish:packages` or `node scripts/publish-packages.mjs --otp=123789`. Prefer an [Automation token](https://www.npmjs.com/settings/tokens) to skip OTP entirely. |
| `Automatic provenance generation not supported` | Remove `provenance` from `publishConfig` in package.json — provenance is CI-only (see GitHub ↔ npm linking above) |
| `dist/ missing` | Run `npm run build -w @techystuff/herald-core -w @techystuff/herald-react` |

## What gets published

Only the `dist/` folder is included (`files: ["dist"]` in each package.json).

- `@techystuff/herald-react` depends on `@techystuff/herald-core` via `^version` (updated by `sync-version-pins.mjs` on release)

## Provenance (optional)

To enable [npm provenance](https://docs.npmjs.com/generating-provenance-statements) from GitHub Actions, add `--provenance` to the publish step in CI after configuring OIDC trust between npm and GitHub.
