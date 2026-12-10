/**
 * Read updates from an inline array or a JSON URL.
 *
 * This package re-exports the adapter implemented in `@techystuff/herald-core`
 * so an app can depend on one content source without importing the others by name.
 * The implementation has zero runtime dependencies and stays inside core; this
 * package depends on core so `HeraldAdapterError` is the same class.
 *
 * @example
 * ```ts
 * import { jsonAdapter } from '@techystuff/herald-adapter-json'
 * import { herald, memorySeen } from '@techystuff/herald-core'
 *
 * const updates = herald({
 *   source: jsonAdapter({ entries: [{ id: '1', title: 'Hello', body: 'World', date: '2026-01-01' }] }),
 *   seen: memorySeen(),
 * })
 * ```
 */
export { jsonAdapter } from '@techystuff/herald-core'
export type { JsonAdapterOptions, JsonHeraldEntryInput } from '@techystuff/herald-core'
