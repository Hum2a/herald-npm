import { defineComponent, h } from 'vue'
import { useHerald } from './useHerald.js'
import { useHeraldUi } from './HeraldRoot.js'

/**
 * Button that toggles the Herald panel. Renders `data-herald-trigger` and an unread badge.
 *
 * @example
 * ```vue
 * <HeraldTrigger>Updates</HeraldTrigger>
 * ```
 */
export const HeraldTrigger = defineComponent({
  name: 'HeraldTrigger',
  setup(_props, { slots }) {
    const { open, setOpen } = useHeraldUi()
    const { unreadCount } = useHerald()
    return () => {
      const count = unreadCount.value
      return h('button', {
        type: 'button',
        'data-herald-trigger': '',
        'aria-expanded': open.value ? 'true' : 'false',
        'aria-label': `What's new — ${count} unread`,
        onClick: () => setOpen(!open.value),
      }, [
        slots.default?.() ?? "What's new",
        count > 0 ? h('span', { 'data-herald-badge': '' }, String(count)) : null,
      ])
    }
  },
})
