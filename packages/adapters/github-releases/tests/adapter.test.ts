import { describe, expect, it, vi } from 'vitest'
import { githubReleases } from '../src/index.js'
import { HeraldAdapterError } from '@techystuff/herald-core'

describe('githubReleases', () => {
  it('normalises a release payload', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [{
        id: 7,
        tag_name: 'v1.0.0',
        name: 'One',
        body: 'Notes',
        published_at: '2024-01-01T00:00:00Z',
        html_url: 'https://example.com',
        prerelease: false,
        draft: false,
      }],
    } as Response)
    const entries = await githubReleases({ repo: 'acme/app' }).fetch()
    expect(entries[0]?.title).toBe('One')
  })

  it('throws HeraldAdapterError when the network fails', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('offline'))
    await expect(githubReleases({ repo: 'acme/app' }).fetch()).rejects.toBeInstanceOf(HeraldAdapterError)
  })
})
