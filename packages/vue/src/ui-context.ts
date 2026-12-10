import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { HeraldWidgetVariant } from './types.js'

/**
 * Panel open state shared by composition components.
 *
 * @example
 * ```ts
 * const { open, setOpen } = useHeraldUi()
 * ```
 */
export interface HeraldUiContext {
  open: Ref<boolean>
  setOpen: (open: boolean) => void
  variant: ComputedRef<HeraldWidgetVariant>
}

/** Injection key for {@link HeraldUiContext}. */
export const HeraldUiContextKey: InjectionKey<HeraldUiContext> = Symbol('herald-ui')
