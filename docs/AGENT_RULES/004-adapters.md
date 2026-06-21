# Adapter Rules

Every adapter MUST:

1. Implement the `HeraldAdapter` interface exactly — `name` string and `fetch()` method
2. Be a factory function called with config that returns the adapter object
3. Handle network errors and throw `HeraldAdapterError` with the adapter name
4. Handle empty/null responses and return `[]` — never throw on empty
5. Handle malformed/unexpected API shapes gracefully
6. Map all fields to `HeraldEntry` — never expose raw source API shapes
7. Convert all date fields to `Date` objects
8. Have a JSDoc `@example` showing the minimal usage

## Required test cases (minimum 4 per adapter)

1. ✅ Success — normalises response to `HeraldEntry[]` correctly
2. ✅ Empty — returns `[]` when source has no entries
3. ✅ Network error — throws `HeraldAdapterError`
4. ✅ Malformed data — throws `HeraldAdapterError` or returns `[]` gracefully

## Factory function template

```ts
export function myAdapter(config: MyAdapterConfig): HeraldAdapter {
  return {
    name: 'my-adapter',
    async fetch(): Promise<HeraldEntry[]> {
      // implementation
    },
  }
}
```
