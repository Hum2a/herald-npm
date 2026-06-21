# Prompt Kit 04 — Release Pipeline

## Context

You are implementing or debugging the Herald release pipeline scripts.

## Before you start

Read:
1. `.cursor/rules/008-release.mdc`
2. `scripts/generate-changelog.ts`
3. `scripts/draft-update-messages.ts`
4. `.github/workflows/release.yml`

## Pipeline overview

```
git commit (conventional commits)
       ↓
npm run release (developer adds changeset)
       ↓
merge to main
       ↓
scripts/generate-changelog.ts
  → parse commits since last tag
  → group by type
  → prepend to CHANGELOG.md
       ↓
scripts/draft-update-messages.ts
  → read latest changelog block
  → call Claude API
  → write packages/core/src/releases/{version}.json
       ↓
changesets/action publishes to npm
       ↓
npm run report:all regenerates reports
       ↓
reports/ committed back to main
```

## Environment variables required

- `ANTHROPIC_API_KEY` — for draft-update-messages.ts
- `NPM_TOKEN` — for changeset publish
- `GITHUB_TOKEN` — provided automatically by Actions

## Definition of done

- [ ] `npm run script:generate-changelog` runs and updates `CHANGELOG.md`
- [ ] `npm run script:draft-update-messages` runs and writes release JSON
- [ ] Release JSON is valid and matches `HeraldEntry[]` shape
- [ ] `npm run report:all` generates all three report files
- [ ] GitHub Actions release workflow runs on merge to main
