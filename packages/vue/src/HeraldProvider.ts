import { computed, defineComponent, onMounted, onScopeDispose, provide, ref } from 'vue'
import type { PropType } from 'vue'
import { herald } from '@techystuff/herald-core'
import type { HeraldConfig, HeraldEntry } from '@techystuff/herald-core'
import { HeraldContext } from './context.js'

/**
 * Provides a Herald instance to child composables and components.
 * The instance is created once from the config received on setup.
 * Child components share one set of refs.
 *
 * @example
 * ```vue
 * <HeraldProvider :config="{ source, seen }">
 *   <HeraldWidget />
 * </HeraldProvider>
 * ```
 */
export const HeraldProvider = defineComponent({
  name: 'HeraldProvider',
  props: {
    config: { type: Object as PropType<HeraldConfig>, required: true },
  },
  setup(props, { slots }) {
    const instance = herald(props.config)
    const entries = ref<HeraldEntry[]>([])
    const unread = ref<HeraldEntry[]>([])
    const isLoading = ref(true)
    const error = ref<Error | null>(null)

    async function load(): Promise<void> {
      isLoading.value = true
      error.value = null
      try {
        const [allEntries, unreadEntries] = await Promise.all([
          instance.getEntries(),
          instance.getUnread(),
        ])
        entries.value = allEntries
        unread.value = unreadEntries
      } catch (err) {
        error.value = err instanceof Error ? err : new Error('Unknown error')
      } finally {
        isLoading.value = false
      }
    }

    function markSeen(id: string): void {
      void instance.markSeen(id).then(() => load())
    }

    function markAllSeen(): void {
      void instance.markAllSeen().then(() => load())
    }

    provide(HeraldContext, {
      entries,
      unread,
      unreadCount: computed(() => unread.value.length),
      isLoading,
      error,
      markSeen,
      markAllSeen,
      refetch: () => { void load() },
    })

    onMounted(() => { void load() })
    onScopeDispose(() => instance.dispose())
    return () => slots.default?.()
  },
})
