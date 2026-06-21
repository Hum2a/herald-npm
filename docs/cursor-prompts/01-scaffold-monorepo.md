# Prompt Kit 01 — Scaffold the Monorepo

## Context

You are initialising the Herald monorepo from scratch. The full structure has been
designed and is documented in the repo. Your job is to get it running end-to-end.

## Before you start

Read these rule files in order:
1. `.cursor/rules/000-overview.mdc`
2. `.cursor/rules/001-architecture.mdc`
3. `.cursor/rules/002-conventions.mdc`

## Task

Install all dependencies and verify the monorepo builds and tests pass.

```bash
npm install
npm run build
npm test
npm run typecheck
```

## Definition of done

- [ ] `npm install` completes with no errors
- [ ] `npm run build` builds all packages to `dist/`
- [ ] `npm test` runs and all tests pass
- [ ] `npm run typecheck` passes with zero errors
- [ ] `npm run sync:agent-rules` runs successfully
- [ ] Husky hooks are installed (`ls .husky/`)
