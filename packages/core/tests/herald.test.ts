import { describe, it, expect, vi } from 'vitest'
import { herald, jsonAdapter, memorySeen, HeraldConfigError } from '../src/index.js'
import type { HeraldEntry } from '../src/index.js'

const mockEntries: HeraldEntry[] = [
  { id: 'entry-1', title: 'Feature A', body: 'Details', date: new Date('2024-03-01'), tags: ['feature'] },
  { id: 'entry-2', title: 'Bug Fix B', body: 'Details', date: new Date('2024-02-01'), tags: ['bugfix'] },
  { id: 'entry-3', title: 'Feature C', body: 'Details', date: new Date('2024-01-01'), tags: ['feature'] },
]

describe('herald()', () => {
  it('returns all entries from adapter', async () => {
    const h = herald({ source: jsonAdapter({ entries: mockEntries }) })
    const entries = await h.getEntries()
    expect(entries).toHaveLength(3)
  })

  it('sorts entries by date descending by default', async () => {
    const h = herald({ source: jsonAdapter({ entries: mockEntries }) })
    const entries = await h.getEntries()
    expect(entries[0]!.id).toBe('entry-1')
    expect(entries[2]!.id).toBe('entry-3')
  })

  it('returns all entries as unread initially', async () => {
    const h = herald({ source: jsonAdapter({ entries: mockEntries }), seen: memorySeen() })
    expect(await h.getUnreadCount()).toBe(3)
  })

  it('marks a single entry as seen', async () => {
    const h = herald({ source: jsonAdapter({ entries: mockEntries }), seen: memorySeen() })
    await h.markSeen('entry-1')
    expect(await h.isSeen('entry-1')).toBe(true)
    expect(await h.getUnreadCount()).toBe(2)
  })

  it('markAllSeen clears all unread', async () => {
    const h = herald({ source: jsonAdapter({ entries: mockEntries }), seen: memorySeen() })
    await h.markAllSeen()
    expect(await h.getUnreadCount()).toBe(0)
  })

  it('applies custom filter', async () => {
    const h = herald({
      source: jsonAdapter({ entries: mockEntries }),
      filter: e => e.tags?.includes('feature') ?? false,
    })
    const entries = await h.getEntries()
    expect(entries).toHaveLength(2)
    expect(entries.every(e => e.tags?.includes('feature'))).toBe(true)
  })

  it('applies custom sort', async () => {
    const h = herald({
      source: jsonAdapter({ entries: mockEntries }),
      sort: (a, b) => a.date.getTime() - b.date.getTime(),
    })
    const entries = await h.getEntries()
    expect(entries[0]!.id).toBe('entry-3')
  })

  it('throws HeraldConfigError when source is missing', () => {
    expect(() => herald({} as never)).toThrow(HeraldConfigError)
  })

  it('calls poll.onUpdate on the configured interval and stops after dispose', async () => {
    vi.useFakeTimers()
    try {
      const onUpdate = vi.fn()
      const source = jsonAdapter({ entries: mockEntries })
      source.poll = { intervalMs: 1000, onUpdate }
      const updates = herald({ source, seen: memorySeen() })
      await vi.advanceTimersByTimeAsync(1000)
      expect(onUpdate).toHaveBeenCalledTimes(1)
      expect(onUpdate.mock.calls[0]?.[0]).toHaveLength(3)
      updates.dispose()
      updates.dispose()
      await vi.advanceTimersByTimeAsync(5000)
      expect(onUpdate).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('ignores errors raised while polling', async () => {
    vi.useFakeTimers()
    try {
      const updates = herald({
        seen: memorySeen(),
        source: {
          name: 'bad',
          async fetch() { throw new Error('nope') },
          poll: { intervalMs: 10, onUpdate: () => undefined },
        },
      })
      await vi.advanceTimersByTimeAsync(30)
      updates.dispose()
    } finally {
      vi.useRealTimers()
    }
  })
})
