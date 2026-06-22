# npm publish setup

Guide for publishing `@techystuff/herald-core` and `@techystuff/herald-react` to the public npm registry.

## Packages

| Package | Description |
|---|---|
| [`@techystuff/herald-core`](https://www.npmjs.com/package/@techystuff/herald-core) | Framework-agnostic core |
| [`@techystuff/herald-react`](https://www.npmjs.com/package/@techystuff/herald-react) | React hooks and components |

`@techystuff/herald-vue` and `@techystuff/herald-svelte` are stubs and excluded from publishing until implemented.

## One-time setup

### 1. Create the `@techystuff` scope on npm

1. Sign in at [npmjs.com](https://www.npmjs.com)
2. Create an **organization** named `techystuff` (produces the `@techystuff` scope)
   - Free tier is fine for open-source packages
3. Add your npm user as an owner of the org

If the `@techystuff` scope is already taken, choose an alternative scope and update package names in `packages/*/package.json`.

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

Runs tests, builds both packages, then `npm publish --dry-run` for each. Nothing is uploaded.

### Publish

```bash
npm run publish:packages
```

This will:

1. Verify `@techystuff/herald-core` and `@techystuff/herald-react` share the same version
2. Confirm you are logged in to npm
3. Run tests for core + react
4. Build both packages
5. Publish **core first**, then **react**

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
npm view @techystuff/herald-react dependencies
```

Install in a fresh project:

```bash
npm install @techystuff/herald-core @techystuff/herald-react
```

## Troubleshooting

| Error | Fix |
|---|---|
| `401 Unauthorized` | Run `npm login` or check token expiry |
| `404 Not Found` on `PUT @techystuff/herald-core` | Re-run `npm logout` then `npm login`; or use an [Automation token](https://www.npmjs.com/settings/tokens). Confirm `npm org ls techystuff` shows `owner`. Verify email on npm profile. |
| `EOTP` / 2FA prompt | Use an Automation token, or pass `--otp=123456` to npm publish |
| `dist/ missing` | Run `npm run build -w @techystuff/herald-core -w @techystuff/herald-react` |

## What gets published

Only the `dist/` folder is included (`files: ["dist"]` in each package.json).

- `@techystuff/herald-react` depends on `@techystuff/herald-core` via `^version` (updated by `sync-version-pins.mjs` on release)

## Provenance (optional)

To enable [npm provenance](https://docs.npmjs.com/generating-provenance-statements) from GitHub Actions, add `--provenance` to the publish step in CI after configuring OIDC trust between npm and GitHub.
