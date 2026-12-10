import type { HeraldAdapter, HeraldEntry } from '../types.js'
import { HeraldAdapterError } from '../errors.js'
import { coerceDate } from '../dates.js'

/**
 * Options for {@link githubReleases}.
 *
 * @example
 * ```ts
 * githubReleases({ repo: 'acme/app', limit: 10 })
 * ```
 */
export interface GitHubReleasesOptions {
  /** Repository in `owner/name` form. */
  repo: string
  /** Fine-grained or classic token. Required for private repositories. */
  token?: string
  /** Number of releases to request. Clamped to the GitHub maximum of 100. */
  limit?: number
}

interface GitHubRelease {
  id: number
  tag_name: string
  name: string | null
  body: string | null
  published_at: string | null
  html_url: string
  prerelease: boolean
  draft: boolean
}

function toEntry(release: GitHubRelease): HeraldEntry | null {
  if (!release || typeof release !== 'object') return null
  if (release.draft || release.prerelease) return null
  if (release.id === undefined || release.id === null) return null
  return {
    id: String(release.id),
    title: release.name ?? release.tag_name ?? 'Release',
    body: release.body ?? '',
    date: coerceDate(release.published_at, new Date()),
    tags: ['release'],
    ...(typeof release.tag_name === 'string' ? { version: release.tag_name } : {}),
    ...(typeof release.html_url === 'string' ? { url: release.html_url } : {}),
  }
}

/**
 * Fetch published GitHub releases. Drafts and prereleases are skipped.
 *
 * @example
 * ```ts
 * herald({
 *   source: githubReleases({ repo: 'acme/app' }),
 * })
 * ```
 */
export function githubReleases(options: GitHubReleasesOptions): HeraldAdapter {
  return {
    name: 'github-releases',
    async fetch(): Promise<HeraldEntry[]> {
      if (!options.repo.includes('/')) {
        throw new HeraldAdapterError(
          `Repository must be owner/name, received "${options.repo}"`,
          'github-releases',
        )
      }
      const perPage = Math.min(100, Math.max(1, options.limit ?? 20))
      const url = `https://api.github.com/repos/${options.repo}/releases?per_page=${perPage}`
      const headers: Record<string, string> = {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      }
      if (options.token) headers.Authorization = `Bearer ${options.token}`

      let res: Response
      try {
        res = await fetch(url, { headers })
      } catch (err) {
        throw new HeraldAdapterError('Network error fetching GitHub releases', 'github-releases', err)
      }
      if (res.status === 404) {
        throw new HeraldAdapterError(`Repository not found: ${options.repo}`, 'github-releases')
      }
      if (!res.ok) throw new HeraldAdapterError(`GitHub API returned ${res.status}`, 'github-releases')

      const payload: unknown = await res.json()
      if (!Array.isArray(payload)) {
        throw new HeraldAdapterError('GitHub API returned an unexpected payload', 'github-releases')
      }
      return payload
        .map(release => toEntry(release as GitHubRelease))
        .filter((entry): entry is HeraldEntry => entry !== null)
    },
  }
}
