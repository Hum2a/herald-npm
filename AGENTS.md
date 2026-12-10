# AGENTS.md

Herald is a framework-agnostic "What's New" library. Read this file before changing packages. The long-form contract is `docs/llms.txt`. Canonical agent rules live in `docs/AGENT_RULES/` and are copied to tool-specific files by `npm run sync:agent-rules`. Do not edit the generated copies (`.cursor/rules`, `copilot-instructions.md`, `.claude/CLAUDE.md`, `.windsurfrules`, `.aiderrules`).

## Packages

| Package | What it is |
|---|---|
| `@techystuff/herald-core` | Zero runtime dependencies. `herald()`, adapters, seen presets, errors. |
| `@techystuff/herald-react` | React 18+ provider, `useHerald()`, widget, primitives. ESM and CJS. |
| `@techystuff/herald-vue` | Vue 3.2+ equivalents. Render functions, ESM and CJS. |
| `@techystuff/herald-svelte` | Svelte 5 equivalents plus `heraldStore()`. ESM only. |
| `@techystuff/herald-adapter-*` | Re-exports of the core adapters for a direct dependency. Implementations stay in core. |

Framework packages must not import each other. Core must not import a framework package or an adapter package (that would be a dependency cycle and would break the zero-dependency rule).

## Public behavior

- `HeraldProvider` captures config on mount. Remount to change source. It calls `dispose()` on unmount.
- `useHerald()` throws if it is outside the provider.
- Widgets render `data-herald-*` attributes and `data-variant`. They ship without CSS.
- Variants (`modal`, `drawer`, `popover`, `banner`, `inline`) do not change JavaScript behavior.
- Adapters map every payload to `HeraldEntry`, return `[]` when the source is empty, and throw `HeraldAdapterError` on network or structural failure.
- `source.poll` starts a timer inside `herald()`. `dispose()` clears it and is safe to call twice.

## Commands

```bash
npm run build
npm test
npm run typecheck
npm run lint
npm run pack:check
```

`pack:check` packs each package and runs publint and `@arethetypeswrong/cli`. It does not publish.

## Publishing

Humza publishes. Do not run `npm publish`, do not merge, and do not deploy the docs site from an agent session.

0.1.0 is already the version in every publishable package. The exact commands are in `docs/NPM-PUBLISH.md`. Short version, from a logged-in npm account that can publish `@techystuff`:

```bash
npm run publish:packages:dry
npm run publish:packages
```

`npm publish` prompts for a 2FA OTP when the account requires it. A non-interactive shell can set `NPM_OTP`. GitHub Actions → **Release** is the trusted-publishing path (`NPM_CONFIG_PROVENANCE=true`) and does not run on push.

Do not run `npm run release:minor` or `changeset version` before the 0.1.0 publish. Those commands bump the version again.
