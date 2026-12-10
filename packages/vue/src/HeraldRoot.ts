import { computed, defineComponent, h, inject, provide, ref } from 'vue'
import type { PropType } from 'vue'
import { HeraldUiContextKey } from './ui-context.js'
import type { HeraldWidgetVariant } from './types.js'

/**
 * Access panel open state from composition components.
 *
 * @example
 * ```ts
 * const { open, setOpen } = useHeraldUi()
 * ```
 */
export function useHeraldUi() {
  const ui = inject(HeraldUiContextKey, null)
  if (!ui) throw new Error('Herald UI components must be used inside <HeraldRoot>')
  return ui
}

/**
 * Root container for a custom Herald UI. Sets `data-herald-widget` and `data-variant`.
 *
 * @example
 * ```vue
 * <HeraldRoot variant="popover">
 *   <HeraldTrigger />
 *   <HeraldPanel />
 * </HeraldRoot>
 * ```
 */
export const HeraldRoot = defineComponent({
  name: 'HeraldRoot',
  props: {
    variant: { type: String as PropType<HeraldWidgetVariant>, default: 'popover' },
  },
  setup(props, { slots }) {
    const open = ref(false)
    provide(HeraldUiContextKey, {
      open,
      setOpen(next: boolean) { open.value = next },
      variant: computed(() => props.variant),
    })
    return () => h('div', {
      'data-herald-widget': '',
      'data-variant': props.variant,
    }, slots.default?.())
  },
})
