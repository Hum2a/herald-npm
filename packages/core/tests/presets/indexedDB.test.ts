import { describe, it, expect, beforeEach } from 'vitest'
import 'fake-indexeddb/auto'
import { indexedDBSeen } from '../../src/index.js'

describe('indexedDBSeen()', () => {
  beforeEach(async () => {
    await indexedDBSeen({ dbName: 'herald_seen_test', storeName: 'seen' }).clear?.()
  })

  it('returns false for unseen entry', async () => {
    const seen = indexedDBSeen({ dbName: 'herald_seen_test' })
    expect(await seen.get('entry-1')).toBe(false)
  })

  it('returns true after set()', async () => {
    const seen = indexedDBSeen({ dbName: 'herald_seen_test' })
    await seen.set('entry-1')
    expect(await seen.get('entry-1')).toBe(true)
  })

  it('getAll() returns all seen IDs', async () => {
    const seen = indexedDBSeen({ dbName: 'herald_seen_test' })
    await seen.set('entry-1')
    await seen.set('entry-2')
    const all = await seen.getAll?.()
    expect(all).toEqual(expect.arrayContaining(['entry-1', 'entry-2']))
    expect(all).toHaveLength(2)
  })

  it('clear() resets all state', async () => {
    const seen = indexedDBSeen({ dbName: 'herald_seen_test' })
    await seen.set('entry-1')
    await seen.clear?.()
    expect(await seen.get('entry-1')).toBe(false)
    expect(await seen.getAll?.()).toEqual([])
  })

  it('does not throw in non-browser environment', async () => {
    const original = globalThis.indexedDB
    Object.defineProperty(globalThis, 'indexedDB', { value: undefined, configurable: true })

    const seen = indexedDBSeen({ dbName: 'herald_seen_ssr_test' })
    await expect(seen.get('entry-1')).resolves.toBe(false)
    await expect(seen.set('entry-1')).resolves.toBeUndefined()
    await expect(seen.getAll?.()).resolves.toEqual([])
    await expect(seen.clear?.()).resolves.toBeUndefined()

    Object.defineProperty(globalThis, 'indexedDB', { value: original, configurable: true })
  })
})
