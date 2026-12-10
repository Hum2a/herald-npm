/**
 * Fetch updates from an RSS 2.0 feed.
 *
 * This package re-exports the adapter implemented in `@techystuff/herald-core`
 * so an app can depend on one content source without importing the others by name.
 * The implementation has zero runtime dependencies and stays inside core; this
 * package depends on core so `HeraldAdapterError` is the same class.
 *
 * @example
 * ```ts
 * import { rssAdapter } from '@techystuff/herald-adapter-rss'
 * import { herald, memorySeen } from '@techystuff/herald-core'
 *
 * const updates = herald({
 *   source: rssAdapter({ url: 'https://example.com/feed.xml' }),
 *   seen: memorySeen(),
 * })
 * ```
 */
export { rssAdapter } from '@techystuff/herald-core'
export type { RssAdapterOptions } from '@techystuff/herald-core'
