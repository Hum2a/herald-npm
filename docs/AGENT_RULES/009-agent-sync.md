# Agent Rules Sync

## Source of truth

`docs/AGENT_RULES/` contains the canonical rule files, numbered for load order.
Never edit any of the following directly — they are generated:

- `.cursor/rules/*.mdc`
- `.claude/CLAUDE.md`
- `.windsurfrules`
- `.aiderrules`
- `copilot-instructions.md`

## Sync process

Run `npm run sync:agent-rules` after any change to `docs/AGENT_RULES/`.
This runs automatically as a pre-commit hook via Husky.

## Adding new rules

1. Create a new file in `docs/AGENT_RULES/` with the next available number prefix
2. Run `npm run sync:agent-rules`
3. Commit both the source file and all derived files

## Numbering scheme

- `000` — project overview (always first)
- `001-099` — architecture and conventions
- `100+` reserved for future package-specific or workflow-specific rules
