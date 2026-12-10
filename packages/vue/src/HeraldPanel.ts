import { defineComponent, h } from 'vue'
import { useHeraldUi } from './HeraldRoot.js'

/**
 * Panel shell shown when the trigger is open. Renders `data-herald-panel`.
 *
 * @example
 * ```vue
 * <HeraldPanel><ul data-herald-list /></HeraldPanel>
 * ```
 */
export const HeraldPanel = defineComponent({
  name: 'HeraldPanel',
  setup(_props, { slots }) {
    const { open } = useHeraldUi()
    return () => {
      if (!open.value) return null
      return h('div', {
        'data-herald-panel': '',
        role: 'dialog',
        'aria-label': "What's new",
      }, slots.default?.())
    }
  },
})
