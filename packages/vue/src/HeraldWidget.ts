import { defineComponent, h } from 'vue'
import type { PropType, VNodeChild } from 'vue'
import { HeraldItem } from './HeraldItem.js'
import { HeraldPanel } from './HeraldPanel.js'
import { HeraldRoot } from './HeraldRoot.js'
import { HeraldTrigger } from './HeraldTrigger.js'
import { useHerald } from './useHerald.js'
import { useHeraldUi } from './HeraldRoot.js'
import type { HeraldWidgetVariant } from './types.js'

const HeraldPanelHeader = defineComponent({
  name: 'HeraldPanelHeader',
  setup() {
    const { setOpen } = useHeraldUi()
    const { markAllSeen } = useHerald()
    return () => h('div', { 'data-herald-panel-header': '' }, [
      h('span', "What's new"),
      h('button', { type: 'button', onClick: () => markAllSeen() }, 'Mark all read'),
      h('button', {
        type: 'button',
        'aria-label': 'Close',
        onClick: () => setOpen(false),
      }, '✕'),
    ])
  },
})

/**
 * Drop-in Herald widget. Wrap it with `HeraldProvider`.
 *
 * @example
 * ```vue
 * <HeraldProvider :config="config">
 *   <HeraldWidget variant="popover" />
 * </HeraldProvider>
 * ```
 */
export const HeraldWidget = defineComponent({
  name: 'HeraldWidget',
  props: {
    variant: { type: String as PropType<HeraldWidgetVariant>, default: 'popover' },
  },
  setup(props, { slots }) {
    const { entries, unread, isLoading } = useHerald()
    return () => {
      const unreadIds = new Set(unread.value.map(entry => entry.id))
      const list: VNodeChild = entries.value.map(entry => h(HeraldItem, {
        key: entry.id,
        entry,
        unread: unreadIds.has(entry.id),
      }))
      const trigger = slots.trigger ?? slots.default
      return h(HeraldRoot, { variant: props.variant }, {
        default: () => [
          h(HeraldTrigger, null, trigger ? { default: () => trigger() } : undefined),
          h(HeraldPanel, null, {
            default: () => [
              h(HeraldPanelHeader),
              isLoading.value ? h('div', { 'data-herald-loading': '' }, 'Loading…') : null,
              h('ul', { 'data-herald-list': '' }, list),
            ],
          }),
        ],
      })
    }
  },
})
