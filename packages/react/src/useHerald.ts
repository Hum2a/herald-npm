import { useState, useEffect, useCallback, useContext } from 'react'
import type { HeraldEntry } from '@techystuff/herald-core'
import type { UseHeraldReturn } from './types.js'
import { HeraldContext } from './HeraldProvider.js'

/**
 * Read Herald entries and seen state from the nearest `<HeraldProvider>`.
 *
 * @example
 * ```tsx
 * const { entries, unreadCount, markSeen } = useHerald()
 * ```
 */
export function useHerald(): UseHeraldReturn {
  const instance = useContext(HeraldContext)
  const [entries, setEntries] = useState<HeraldEntry[]>([])
  const [unread, setUnread] = useState<HeraldEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  if (!instance) {
    throw new Error('useHerald() must be used inside <HeraldProvider>')
  }

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [allEntries, unreadEntries] = await Promise.all([
        instance.getEntries(),
        instance.getUnread(),
      ])
      setEntries(allEntries)
      setUnread(unreadEntries)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
    } finally {
      setIsLoading(false)
    }
  }, [instance])

  useEffect(() => { void load() }, [load])

  const markSeen = useCallback((id: string) => {
    void instance.markSeen(id).then(load)
  }, [instance, load])

  const markAllSeen = useCallback(() => {
    void instance.markAllSeen().then(load)
  }, [instance, load])

  return {
    entries,
    unread,
    unreadCount: unread.length,
    isLoading,
    error,
    markSeen,
    markAllSeen,
    refetch: load,
  }
}
