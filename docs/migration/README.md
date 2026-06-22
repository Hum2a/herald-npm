# Migration guides

Add a markdown file here for each **breaking** release (e.g. `v1.0.0.md`) when public API changes require consumer updates.

## Template

```markdown
# Migrating to vX.Y.Z

## Breaking changes

### Change title

**Before:**
\`\`\`ts
// old API
\`\`\`

**After:**
\`\`\`ts
// new API
\`\`\`

## Checklist

- [ ] Update package versions
- [ ] ...
```

Link migration guides from the changelog entry and release notes JSON in `packages/core/src/releases/`.
