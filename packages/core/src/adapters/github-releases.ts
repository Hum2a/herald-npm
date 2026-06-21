import type { HeraldAdapter, HeraldEntry } from '../types.js'
import { HeraldAdapterError } from '../errors.js'

export interface GitHubReleasesOptions {
  repo: string
  token?: string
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

export function githubReleases(options: GitHubReleasesOptions): HeraldAdapter {
  return {
    name: 'github-releases',
    async fetch(): Promise<HeraldEntry[]> {
      const url = `https://api.github.com/repos/${options.repo}/releases?per_page=${options.limit ?? 20}`
      const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
      if (options.token) headers['Authorization'] = `Bearer ${options.token}`
      let res: Response
      try { res = await fetch(url, { headers }) }
      catch (err) { throw new HeraldAdapterError(`Network error fetching GitHub releases`, 'github-releases', err) }
      if (res.status === 404) throw new HeraldAdapterError(`Repository not found: ${options.repo}`, 'github-releases')
      if (!res.ok) throw new HeraldAdapterError(`GitHub API returned ${res.status}`, 'github-releases')
      const releases = await res.json() as GitHubRelease[]
      return releases.filter(r => !r.draft && !r.prerelease).map(r => ({
        id: String(r.id),
        title: r.name ?? r.tag_name,
        body: r.body ?? '',
        version: r.tag_name,
        date: new Date(r.published_at ?? Date.now()),
        url: r.html_url,
        tags: ['release'],
      }))
    },
  }
}
