import { getContext, setContext } from 'svelte'
import { writable } from 'svelte/store'
import type { Writable } from 'svelte/store'
import type { HeraldWidgetVariant } from './types.js'

/** Context key for panel open state. */
export const UI_CONTEXT = Symbol('herald-ui')

/**
 * Panel open state shared by composition components.
 *
 * @example
 * ```ts
 * const { open, setOpen } = useHeraldUi()
 * ```
 */
export interface HeraldUi {
  open: Writable<boolean>
  setOpen: (open: boolean) => void
  variant: HeraldWidgetVariant
}

/**
 * Create UI state and, when called during component init, store it on context.
 */
export function createHeraldUi(variant: HeraldWidgetVariant): HeraldUi {
  const open = writable(false)
  const ui: HeraldUi = {
    open,
    variant,
    setOpen(next: boolean) { open.set(next) },
  }
  setContext(UI_CONTEXT, ui)
  return ui
}

/**
 * Read panel open state. Must be called inside `HeraldRoot`.
 *
 * @example
 * ```svelte
 * <script>
 *   import { useHeraldUi } from '@techystuff/herald-svelte'
 *   const { open, setOpen } = useHeraldUi()
 * </script>
 * ```
 */
export function useHeraldUi(): HeraldUi {
  const ui = getContext<HeraldUi | undefined>(UI_CONTEXT)
  if (!ui) throw new Error('Herald UI components must be used inside <HeraldRoot>')
  return ui
}
