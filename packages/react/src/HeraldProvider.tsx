import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { herald } from '@techystuff/herald-core'
import type { HeraldEntry, HeraldInstance } from '@techystuff/herald-core'
import type { HeraldProviderProps, UseHeraldReturn } from './types.js'

export const HeraldContext = createContext<UseHeraldReturn | undefined>(undefined)

/**
 * Read Herald entries and seen state from the nearest `<HeraldProvider>`.
 * Every caller shares one load, so marking an item seen updates the badge.
 *
 * @example
 * ```tsx
 * const { entries, unreadCount, markSeen } = useHerald()
 * ```
 */
export function useHerald(): UseHeraldReturn {
  const value = useContext(HeraldContext)
  if (!value) throw new Error('useHerald() must be used inside <HeraldProvider>')
  return value
}

/**
 * Provides a Herald instance to child hooks and components.
 *
 * The instance is created from the config captured on mount, so an inline
 * config object does not rebuild Herald on every parent render. Remount the
 * provider to point it at a different source. Polling timers start in an
 * effect and are cleared on unmount, including React Strict Mode replays.
 *
 * @example
 * ```tsx
 * <HeraldProvider config={{ source: jsonAdapter({ entries }) }}>
 *   <HeraldWidget />
 * </HeraldProvider>
 * ```
 */
export function HeraldProvider({ config, children }: HeraldProviderProps) {
  const configRef = useRef(config)
  const instanceRef = useRef<HeraldInstance | null>(null)
  const [entries, setEntries] = useState<HeraldEntry[]>([])
  const [unread, setUnread] = useState<HeraldEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const load = useCallback(async () => {
    const instance = instanceRef.current
    if (!instance) return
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
  }, [])

  useEffect(() => {
    const created = herald(configRef.current)
    instanceRef.current = created
    void load()
    return () => {
      created.dispose()
      if (instanceRef.current === created) instanceRef.current = null
    }
  }, [load])

  const markSeen = useCallback((id: string) => {
    const instance = instanceRef.current
    if (!instance) return
    void instance.markSeen(id).then(() => load())
  }, [load])

  const markAllSeen = useCallback(() => {
    const instance = instanceRef.current
    if (!instance) return
    void instance.markAllSeen().then(() => load())
  }, [load])

  const value = useMemo<UseHeraldReturn>(() => ({
    entries,
    unread,
    unreadCount: unread.length,
    isLoading,
    error,
    markSeen,
    markAllSeen,
    refetch: () => { void load() },
  }), [entries, unread, isLoading, error, markSeen, markAllSeen, load])

  return (
    <HeraldContext.Provider value={value}>
      {children}
    </HeraldContext.Provider>
  )
}
