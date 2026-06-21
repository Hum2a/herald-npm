# Testing Rules

## Tooling

- **Vitest** for all tests — no Jest
- **MSW** (Mock Service Worker) for all HTTP mocking in adapter tests — no `vi.mock` of fetch
  (Exception: `vi.fn()` for fetch is acceptable in simple unit tests where MSW is overkill)
- **@testing-library/react** for hook and component tests
- **memorySeen()** in all tests — never real localStorage or indexedDB

## Coverage thresholds

Enforced in CI via `vitest.config.ts`:
- Lines: 80% minimum
- Functions: 80% minimum
- Branches: 80% minimum
- Statements: 80% minimum

## Rules

- Test files import from the package index, never from internal files
- Snapshot tests are banned — too brittle, test behaviour instead
- Every test description reads like a sentence: "returns empty array when no entries"
- Group related tests in `describe` blocks matching the function/component name
- Use `beforeEach` for shared setup, never shared mutable state between tests
- Async tests must `await` all async operations — no floating promises

## Required adapter test cases

Every adapter needs these 4 minimum:
1. Normalises success response to `HeraldEntry[]`
2. Returns `[]` on empty response
3. Throws `HeraldAdapterError` on network failure
4. Throws `HeraldAdapterError` or returns `[]` on malformed data
