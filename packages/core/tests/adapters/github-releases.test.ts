import { describe, it, expect, vi } from 'vitest'
import { githubReleases, HeraldAdapterError } from '../../src/index.js'

const mockRelease = {
  id: 123,
  tag_name: 'v1.0.0',
  name: 'First Release',
  body: 'Initial release',
  published_at: '2024-01-01T00:00:00Z',
  html_url: 'https://github.com/user/repo/releases/tag/v1.0.0',
  prerelease: false,
  draft: false,
}

describe('githubReleases()', () => {
  it('normalises GitHub release to HeraldEntry', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [mockRelease],
    } as Response)

    const adapter = githubReleases({ repo: 'user/repo' })
    const entries = await adapter.fetch()

    expect(entries[0]).toMatchObject({
      id: '123',
      title: 'First Release',
      body: 'Initial release',
      version: 'v1.0.0',
      tags: ['release'],
    })
    expect(entries[0]!.date).toBeInstanceOf(Date)
  })

  it('filters out drafts and prereleases', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        mockRelease,
        { ...mockRelease, id: 124, draft: true },
        { ...mockRelease, id: 125, prerelease: true },
      ],
    } as Response)

    const entries = await githubReleases({ repo: 'user/repo' }).fetch()
    expect(entries).toHaveLength(1)
  })

  it('returns empty array when no releases', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response)
    expect(await githubReleases({ repo: 'user/repo' }).fetch()).toEqual([])
  })

  it('throws HeraldAdapterError on 404', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 } as Response)
    await expect(githubReleases({ repo: 'bad/repo' }).fetch()).rejects.toThrow(HeraldAdapterError)
  })

  it('throws HeraldAdapterError on network failure', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network'))
    await expect(githubReleases({ repo: 'user/repo' }).fetch()).rejects.toThrow(HeraldAdapterError)
  })

  it('throws HeraldAdapterError when the payload is not an array', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ message: 'bad' }),
    } as Response)
    await expect(githubReleases({ repo: 'user/repo' }).fetch()).rejects.toThrow(HeraldAdapterError)
  })

  it('throws HeraldAdapterError when repo is not owner/name', async () => {
    await expect(githubReleases({ repo: 'not-a-repo' }).fetch()).rejects.toThrow(HeraldAdapterError)
  })

  it('skips malformed release objects', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [null, mockRelease],
    } as Response)
    const entries = await githubReleases({ repo: 'user/repo' }).fetch()
    expect(entries).toHaveLength(1)
    expect(entries[0]!.id).toBe('123')
  })
})
