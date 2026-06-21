import { describe, it, expect } from 'vitest'
import { memorySeen, localStorageSeen } from '../src/index.js'

describe('memorySeen()', () => {
  it('returns false for unseen entry', () => {
    const seen = memorySeen()
    expect(seen.get('entry-1')).toBe(false)
  })

  it('returns true after marking seen', async () => {
    const seen = memorySeen()
    await seen.set('entry-1')
    expect(seen.get('entry-1')).toBe(true)
  })

  it('getAll returns all seen ids', async () => {
    const seen = memorySeen()
    await seen.set('entry-1')
    await seen.set('entry-2')
    expect(seen.getAll?.()).toEqual(expect.arrayContaining(['entry-1', 'entry-2']))
  })

  it('clear resets all state', async () => {
    const seen = memorySeen()
    await seen.set('entry-1')
    await seen.clear?.()
    expect(seen.get('entry-1')).toBe(false)
  })
})

describe('localStorageSeen()', () => {
  it('returns false for unseen entry (SSR safe)', () => {
    const seen = localStorageSeen()
    expect(seen.get('entry-1')).toBe(false)
  })

  it('does not throw in non-browser environment', () => {
    const seen = localStorageSeen()
    expect(() => seen.set('entry-1')).not.toThrow()
    expect(() => seen.get('entry-1')).not.toThrow()
    expect(() => seen.clear?.()).not.toThrow()
  })
})
