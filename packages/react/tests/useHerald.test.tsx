import { describe, it, expect } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { HeraldProvider, useHerald } from '../src/index.js'
import { jsonAdapter, memorySeen } from '@techystuff/herald-core'
import type { HeraldEntry } from '@techystuff/herald-core'

const mockEntries: HeraldEntry[] = [
  { id: 'entry-1', title: 'Feature A', body: 'Details', date: new Date('2024-03-01') },
  { id: 'entry-2', title: 'Bug Fix B', body: 'Details', date: new Date('2024-02-01') },
]

function createWrapper() {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <HeraldProvider config={{ source: jsonAdapter({ entries: mockEntries }), seen: memorySeen() }}>
        {children}
      </HeraldProvider>
    )
  }
}

describe('useHerald()', () => {
  it('returns loading state with no entries initially', () => {
    const { result } = renderHook(() => useHerald(), { wrapper: createWrapper() })
    expect(result.current.isLoading).toBe(true)
    expect(result.current.entries).toEqual([])
  })

  it('returns entries after load', async () => {
    const { result } = renderHook(() => useHerald(), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.entries).toHaveLength(2)
    expect(result.current.unreadCount).toBe(2)
  })

  it('decrements unreadCount after markSeen', async () => {
    const { result } = renderHook(() => useHerald(), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    act(() => { result.current.markSeen('entry-1') })
    await waitFor(() => expect(result.current.unreadCount).toBe(1))
  })

  it('sets unreadCount to 0 after markAllSeen', async () => {
    const { result } = renderHook(() => useHerald(), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    act(() => { result.current.markAllSeen() })
    await waitFor(() => expect(result.current.unreadCount).toBe(0))
  })

  it('refetches entries', async () => {
    const { result } = renderHook(() => useHerald(), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    act(() => { result.current.refetch() })
    await waitFor(() => expect(result.current.entries).toHaveLength(2))
  })

  it('records a thrown non-Error from the adapter', async () => {
    function Wrapper({ children }: { children: ReactNode }) {
      return (
        <HeraldProvider config={{
          source: { name: 'bad', async fetch() { throw 'nope' } },
          seen: memorySeen(),
        }}>
          {children}
        </HeraldProvider>
      )
    }
    const { result } = renderHook(() => useHerald(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current.error?.message).toBe('Unknown error'))
  })

  it('throws when used outside HeraldProvider', () => {
    expect(() => renderHook(() => useHerald())).toThrow(
      'useHerald() must be used inside <HeraldProvider>',
    )
  })
})
