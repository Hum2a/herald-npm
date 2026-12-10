import { describe, expect, it } from 'vitest'
import { jsonAdapter } from '../src/index.js'

describe('jsonAdapter', () => {
  it('normalises inline entries', async () => {
    const entries = await jsonAdapter({
      entries: [{ id: '1', title: 'Hello', body: 'World', date: '2024-01-01' }],
    }).fetch()
    expect(entries[0]?.title).toBe('Hello')
    expect(entries[0]?.date).toBeInstanceOf(Date)
  })

  it('returns an empty array when entries is empty', async () => {
    expect(await jsonAdapter({ entries: [] }).fetch()).toEqual([])
  })
})
