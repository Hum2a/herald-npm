import type { HeraldConfig, HeraldEntry } from '@techystuff/herald-core'
import type { ComputedRef, Ref } from 'vue'

/**
 * Reactive Herald state. Refs unwrap automatically inside Vue templates.
 *
 * @example
 * ```ts
 * const { entries, unreadCount, markSeen } = useHerald()
 * ```
 */
export interface UseHeraldReturn {
  entries: Ref<HeraldEntry[]>
  unread: Ref<HeraldEntry[]>
  unreadCount: ComputedRef<number>
  isLoading: Ref<boolean>
  error: Ref<Error | null>
  markSeen: (id: string) => void
  markAllSeen: () => void
  refetch: () => void
}

/**
 * Props for {@link HeraldProvider}.
 *
 * @example
 * ```vue
 * <HeraldProvider :config="config"><HeraldWidget /></HeraldProvider>
 * ```
 */
export interface HeraldProviderProps {
  config: HeraldConfig
}

/** Layout variant. Appearance is controlled with CSS on `data-variant`. */
export type HeraldWidgetVariant = 'modal' | 'drawer' | 'popover' | 'banner' | 'inline'

/**
 * Props for {@link HeraldWidget}.
 *
 * @example
 * ```vue
 * <HeraldWidget variant="popover" />
 * ```
 */
export interface HeraldWidgetProps {
  variant?: HeraldWidgetVariant
}

/**
 * Props for {@link HeraldRoot}.
 *
 * @example
 * ```vue
 * <HeraldRoot variant="drawer" />
 * ```
 */
export interface HeraldRootProps {
  variant?: HeraldWidgetVariant
}

/**
 * Props for {@link HeraldItem}.
 *
 * @example
 * ```vue
 * <HeraldItem :entry="entry" :unread="true" />
 * ```
 */
export interface HeraldItemProps {
  entry: HeraldEntry
  unread?: boolean
  onSelect?: (id: string) => void
}
