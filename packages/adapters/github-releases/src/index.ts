/**
 * Fetch published GitHub releases. Drafts and prereleases are skipped.
 *
 * This package re-exports the adapter implemented in `@techystuff/herald-core`
 * so an app can depend on one content source without importing the others by name.
 * The implementation has zero runtime dependencies and stays inside core; this
 * package depends on core so `HeraldAdapterError` is the same class.
 *
 * @example
 * ```ts
 * import { githubReleases } from '@techystuff/herald-adapter-github'
 * import { herald, memorySeen } from '@techystuff/herald-core'
 *
 * const updates = herald({
 *   source: githubReleases({ repo: 'acme/app' }),
 *   seen: memorySeen(),
 * })
 * ```
 */
export { githubReleases } from '@techystuff/herald-core'
export type { GitHubReleasesOptions } from '@techystuff/herald-core'
