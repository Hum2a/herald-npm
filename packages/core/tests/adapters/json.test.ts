import { describe, it, expect, vi, beforeEach } from 'vitest'
import { jsonAdapter, HeraldAdapterError } from '../../src/index.js'
import type { HeraldEntry } from '../../src/index.js'

const mockEntries: HeraldEntry[] = [
  { id: '1', title: 'Test', body: 'Body', date: new Date('2024-01-01') }
]

describe('jsonAdapter()', () => {
  it('returns inline entries directly', async () => {
    const adapter = jsonAdapter({ entries: mockEntries })
    const result = await adapter.fetch()
    expect(result).toHaveLength(1)
    expect(result[0]!.id).toBe('1')
  })

  it('normalises date strings to Date objects from URL', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: '1', title: 'Test', body: '', date: '2024-01-01' }],
    } as Response)

    const adapter = jsonAdapter({ url: '/changelog.json' })
    const result = await adapter.fetch()
    expect(result[0]!.date).toBeInstanceOf(Date)
  })

  it('returns empty array for empty entries', async () => {
    const adapter = jsonAdapter({ entries: [] })
    expect(await adapter.fetch()).toEqual([])
  })

  it('throws HeraldAdapterError on network failure', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network'))
    const adapter = jsonAdapter({ url: '/changelog.json' })
    await expect(adapter.fetch()).rejects.toThrow(HeraldAdapterError)
  })

  it('throws HeraldAdapterError on non-ok response', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 } as Response)
    const adapter = jsonAdapter({ url: '/changelog.json' })
    await expect(adapter.fetch()).rejects.toThrow(HeraldAdapterError)
  })

  it('throws HeraldAdapterError when response is not an array', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ error: 'not an array' }),
    } as Response)
    const adapter = jsonAdapter({ url: '/changelog.json' })
    await expect(adapter.fetch()).rejects.toThrow(HeraldAdapterError)
  })

  it('throws HeraldAdapterError when neither entries nor url provided', async () => {
    const adapter = jsonAdapter({})
    await expect(adapter.fetch()).rejects.toThrow(HeraldAdapterError)
  })
})
