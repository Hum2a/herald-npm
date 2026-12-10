import { describe, expect, it, vi } from 'vitest'
import { rssAdapter } from '../src/index.js'
import { HeraldAdapterError } from '@techystuff/herald-core'

describe('rssAdapter', () => {
  it('returns an empty array for an empty feed', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '<rss><channel></channel></rss>',
    } as Response)
    expect(await rssAdapter({ url: 'https://example.com/feed.xml' }).fetch()).toEqual([])
  })

  it('throws HeraldAdapterError when the network fails', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('offline'))
    await expect(rssAdapter({ url: 'https://example.com/feed.xml' }).fetch()).rejects.toBeInstanceOf(HeraldAdapterError)
  })
})
