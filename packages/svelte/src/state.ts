import { derived, writable } from 'svelte/store'
import type { HeraldEntry, HeraldInstance } from '@techystuff/herald-core'

/**
 * Shared loading and seen-state logic used by `heraldStore` and `useHerald`.
 */
export function createHeraldState(getInstance: () => HeraldInstance | null) {
  const entries = writable<HeraldEntry[]>([])
  const unread = writable<HeraldEntry[]>([])
  const isLoading = writable(true)
  const error = writable<Error | null>(null)
  const unreadCount = derived(unread, items => items.length)

  async function load(): Promise<void> {
    const instance = getInstance()
    if (!instance) return
    isLoading.set(true)
    error.set(null)
    try {
      const [allEntries, unreadEntries] = await Promise.all([
        instance.getEntries(),
        instance.getUnread(),
      ])
      entries.set(allEntries)
      unread.set(unreadEntries)
    } catch (err) {
      error.set(err instanceof Error ? err : new Error('Unknown error'))
    } finally {
      isLoading.set(false)
    }
  }

  function markSeen(id: string): void {
    const instance = getInstance()
    if (!instance) return
    void instance.markSeen(id).then(() => load())
  }

  function markAllSeen(): void {
    const instance = getInstance()
    if (!instance) return
    void instance.markAllSeen().then(() => load())
  }

  return {
    entries,
    unread,
    unreadCount,
    isLoading,
    error,
    markSeen,
    markAllSeen,
    refetch: () => { void load() },
    load,
  }
}
