import { herald } from '@techystuff/herald-core'
import type { HeraldConfig } from '@techystuff/herald-core'
import { createHeraldState } from './state.js'
import type { HeraldStore } from './types.js'

/**
 * Create a Svelte store around a Herald instance. Call `destroy()` to stop polling.
 *
 * @example
 * ```ts
 * import { heraldStore } from '@techystuff/herald-svelte'
 * import { jsonAdapter, memorySeen } from '@techystuff/herald-core'
 *
 * const updates = heraldStore({
 *   source: jsonAdapter({ entries: [] }),
 *   seen: memorySeen(),
 * })
 * ```
 */
export function heraldStore(config: HeraldConfig): HeraldStore {
  const instance = herald(config)
  const state = createHeraldState(() => instance)
  void state.load()
  return {
    entries: state.entries,
    unread: state.unread,
    unreadCount: state.unreadCount,
    isLoading: state.isLoading,
    error: state.error,
    markSeen: state.markSeen,
    markAllSeen: state.markAllSeen,
    refetch: state.refetch,
    destroy: () => instance.dispose(),
  }
}
