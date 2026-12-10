import { defineComponent, h } from 'vue'
import type { PropType } from 'vue'
import type { HeraldEntry } from '@techystuff/herald-core'
import { useHerald } from './useHerald.js'

/**
 * Single update entry. Renders `data-herald-item` and marks the entry seen on click.
 *
 * @example
 * ```vue
 * <HeraldItem :entry="entry" :unread="true" />
 * ```
 */
export const HeraldItem = defineComponent({
  name: 'HeraldItem',
  props: {
    entry: { type: Object as PropType<HeraldEntry>, required: true },
    unread: { type: Boolean, default: false },
    onSelect: { type: Function as PropType<(id: string) => void>, default: undefined },
  },
  setup(props) {
    const { markSeen } = useHerald()
    return () => {
      const entry = props.entry
      return h('li', {
        'data-herald-item': '',
        'data-unread': props.unread ? 'true' : 'false',
        onClick: () => {
          markSeen(entry.id)
          props.onSelect?.(entry.id)
        },
      }, [
        entry.image ? h('img', { 'data-herald-image': '', src: entry.image, alt: '' }) : null,
        entry.version ? h('span', { 'data-herald-version': '' }, entry.version) : null,
        h('h3', { 'data-herald-title': '' }, entry.title),
        h('p', { 'data-herald-date': '' }, entry.date.toLocaleDateString()),
        h('div', { 'data-herald-body': '' }, entry.body),
        ...(entry.tags ?? []).map(tag => h('span', { 'data-herald-tag': '', key: tag }, tag)),
      ])
    }
  },
})
