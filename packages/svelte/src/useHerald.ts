import { getContext } from 'svelte'
import { HERALD_CONTEXT } from './context.js'
import type { UseHeraldReturn } from './types.js'

/**
 * Read Herald entries from the nearest `HeraldProvider`. Call during component init.
 * Every caller shares the provider's stores.
 *
 * @example
 * ```svelte
 * <script>
 *   import { useHerald } from '@techystuff/herald-svelte'
 *   const { entries, markSeen } = useHerald()
 * </script>
 * ```
 */
export function useHerald(): UseHeraldReturn {
  const state = getContext<UseHeraldReturn | undefined>(HERALD_CONTEXT)
  if (!state) throw new Error('useHerald() must be used inside <HeraldProvider>')
  return state
}
