/**
 * Fetch updates from an Atom syndication feed.
 *
 * This package re-exports the adapter implemented in `@techystuff/herald-core`
 * so an app can depend on one content source without importing the others by name.
 * The implementation has zero runtime dependencies and stays inside core; this
 * package depends on core so `HeraldAdapterError` is the same class.
 *
 * @example
 * ```ts
 * import { atomAdapter } from '@techystuff/herald-adapter-atom'
 * import { herald, memorySeen } from '@techystuff/herald-core'
 *
 * const updates = herald({
 *   source: atomAdapter({ url: 'https://example.com/feed.atom' }),
 *   seen: memorySeen(),
 * })
 * ```
 */
export { atomAdapter } from '@techystuff/herald-core'
export type { AtomAdapterOptions } from '@techystuff/herald-core'
