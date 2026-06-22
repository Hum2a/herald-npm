import { describe, it, expect } from 'vitest'
import type { HeraldEntry } from '../src/index.js'

describe('@techystuff/herald-svelte', () => {
  it('re-exports core types', () => {
    const entry: HeraldEntry = {
      id: '1',
      title: 'Test',
      body: 'Body',
      date: new Date(),
    }
    expect(entry.id).toBe('1')
  })
})
