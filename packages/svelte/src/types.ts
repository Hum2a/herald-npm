import type { HeraldEntry } from '@techystuff/herald-core'
import type { Readable, Writable } from 'svelte/store'

/** Layout variant. Appearance is controlled with CSS on `data-variant`. */
export type HeraldWidgetVariant = 'modal' | 'drawer' | 'popover' | 'banner' | 'inline'

/**
 * Headless Herald state backed by Svelte stores.
 *
 * @example
 * ```ts
 * const updates = heraldStore({ source, seen: memorySeen() })
 * updates.entries.subscribe(entries => console.log(entries.length))
 * updates.destroy()
 * ```
 */
export interface HeraldStore {
  entries: Writable<HeraldEntry[]>
  unread: Writable<HeraldEntry[]>
  unreadCount: Readable<number>
  isLoading: Writable<boolean>
  error: Writable<Error | null>
  markSeen: (id: string) => void
  markAllSeen: () => void
  refetch: () => void
  destroy: () => void
}

/**
 * Store slice returned by `useHerald()` inside a component. Does not include `destroy`.
 *
 * @example
 * ```ts
 * const { entries, markSeen } = useHerald()
 * ```
 */
export type UseHeraldReturn = Omit<HeraldStore, 'destroy'>
