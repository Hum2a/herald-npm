import { inject } from 'vue'
import { HeraldContext } from './context.js'
import type { UseHeraldReturn } from './types.js'

/**
 * Read Herald entries and seen state from the nearest `HeraldProvider`.
 * Every caller shares one load, so marking an item seen updates the badge.
 *
 * @example
 * ```ts
 * const { entries, unreadCount, markSeen } = useHerald()
 * ```
 */
export function useHerald(): UseHeraldReturn {
  const state = inject(HeraldContext, null)
  if (!state) throw new Error('useHerald() must be used inside <HeraldProvider>')
  return state
}
