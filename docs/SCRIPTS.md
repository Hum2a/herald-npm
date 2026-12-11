# Scripts reference

Root `package.json` scripts for development, release, and reporting.

## Development

| Script | Description |
|---|---|
| `npm run build` | Build all workspaces that define a build script |
| `npm run build:web` | Build herald packages + docs site |
| `npm run test` | Run tests in all workspaces |
| `npm run test:coverage` | Coverage across workspaces |
| `npm run typecheck` | Typecheck all workspaces |
| `npm run dev` | Docs site dev server (`apps/web`, port 5173) |
| `npm run dev:playground` | Consumer test app (`apps/playground`, port 5190) |

## Playground

| Script | Description |
|---|---|
| `npm run playground:install` | Build, `npm pack`, install tarballs into playground |
| `npm run playground:restore` | Restore playground to workspace `"*"` deps |

See [PLAYGROUND.md](./PLAYGROUND.md).

## Release & publish

| Script | Description |
|---|---|
| `npm run release:current` | Show current tag and package versions |
| `npm run release:patch` / `:minor` / `:major` | Bump, changelog, tag, push |
| `npm run release:patch:dry` | Preview release without writing |
| `npm run release:package` | Patch bump + tag + publish to npm |
| `npm run publish:packages` | Test, build, and publish the versions already committed |
| `npm run publish:packages:dry` | Dry-run publish |
| `npm run release` | Add a Changeset (local; the Release workflow does not consume it) |
| `node scripts/ci-release.mjs <prepare\|publish\|commit\|push\|releases>` | Release helper. `.github/workflows/release.yml` runs these subcommands in that order |

See [RELEASE.md](./RELEASE.md) and [NPM-PUBLISH.md](./NPM-PUBLISH.md).

## Deploy

| Script | Description |
|---|---|
| `npm run deploy` | Build docs site + deploy to Cloudflare Pages |
| `npm run deploy:only` | Deploy existing `apps/web/dist` |

See [DEPLOYMENT.md](./DEPLOYMENT.md).

## Reports

| Script | Description |
|---|---|
| `npm run report:loc` | Lines of code per package |
| `npm run report:coverage` | Coverage summary table |
| `npm run report:bundle-size` | Bundle size vs thresholds |
| `npm run report:all` | Run all three reports |

Output is written to `reports/`.

## Maintenance

| Script | Description |
|---|---|
| `npm run sync:agent-rules` | Sync `docs/AGENT_RULES/` → `.cursor/rules/` and ignore files |
| `npm run script:sync-version-pins` | Update semver strings after release (via `release-tag.ts`) |
| `npm run script:generate-changelog` | Regenerate `CHANGELOG.md` |
| `npm run script:draft-update-messages` | Draft release entry copy (optional AI) |
