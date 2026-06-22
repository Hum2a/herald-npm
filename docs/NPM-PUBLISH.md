# npm publish setup

Guide for publishing `@herald/core` and `@herald/react` to the public npm registry.

## Packages

| Package | Description |
|---|---|
| [`@herald/core`](https://www.npmjs.com/package/@herald/core) | Framework-agnostic core |
| [`@herald/react`](https://www.npmjs.com/package/@herald/react) | React hooks and components |

`@herald/vue` and `@herald/svelte` are stubs and excluded from publishing until implemented.

## One-time setup

### 1. Create the `@herald` scope on npm

1. Sign in at [npmjs.com](https://www.npmjs.com)
2. Create an **organization** named `herald` (produces the `@herald` scope)
   - Free tier is fine for open-source packages
3. Add your npm user as an owner of the org

If the `@herald` scope is already taken, choose an alternative scope and update package names in `packages/*/package.json`.

### 2. Log in locally

```bash
npm login
npm whoami
```

Use a user account that has **publish** access to the `@herald` org.

### 3. GitHub Actions secret (CI publish)

For automated publishes via `.github/workflows/release.yml`:

1. Go to [npm Access Tokens](https://www.npmjs.com/settings/~your-user/tokens)
2. Create an **Automation** token (or Granular token with publish on `@herald/*`)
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

1. Verify `@herald/core` and `@herald/react` share the same version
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
npm view @herald/core version
npm view @herald/react version
npm view @herald/react dependencies
```

Install in a fresh project:

```bash
npm install @herald/core @herald/react
```

## Troubleshooting

| Error | Fix |
|---|---|
| `401 Unauthorized` | Run `npm login` or check token expiry |
| `404 Not Found` on `@herald/*` | Create the `@herald` org; first publish requires org access |
| `403 Forbidden` | Your user needs publish rights on the org |
| `402 Payment Required` | Scoped packages need `publishConfig.access: public` (already set) |
| `Version mismatch` | Bump both packages to the same version (`npm run release:patch`) |
| `EOTP` / 2FA prompt | Use an Automation token, or pass `--otp=123456` to npm publish |
| `dist/ missing` | Run `npm run build -w @herald/core -w @herald/react` |

## What gets published

Only the `dist/` folder is included (`files: ["dist"]` in each package.json).

- `@herald/react` depends on `@herald/core` via `^version` (updated by `sync-version-pins.mjs` on release)

## Provenance (optional)

To enable [npm provenance](https://docs.npmjs.com/generating-provenance-statements) from GitHub Actions, add `--provenance` to the publish step in CI after configuring OIDC trust between npm and GitHub.
