import { describe, expect, it, vi } from 'vitest'
import { atomAdapter } from '../src/index.js'
import { HeraldAdapterError } from '@techystuff/herald-core'

describe('atomAdapter', () => {
  it('returns an empty array when the feed has no entries', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '<feed></feed>',
    } as Response)
    expect(await atomAdapter({ url: 'https://example.com/feed.atom' }).fetch()).toEqual([])
  })

  it('throws HeraldAdapterError when the network fails', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('offline'))
    await expect(atomAdapter({ url: 'https://example.com/feed.atom' }).fetch()).rejects.toBeInstanceOf(HeraldAdapterError)
  })
})
