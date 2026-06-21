import { useHerald } from './useHerald.js'
import { useHeraldUi } from './HeraldRoot.js'
import type { HeraldTriggerProps } from './types.js'

/**
 * Button that toggles the Herald panel. Renders `data-herald-trigger` and optional badge.
 *
 * @example
 * ```tsx
 * <HeraldTrigger>Updates</HeraldTrigger>
 * ```
 */
export function HeraldTrigger({ children }: HeraldTriggerProps) {
  const { open, setOpen } = useHeraldUi()
  const { unreadCount } = useHerald()

  return (
    <button
      data-herald-trigger
      onClick={() => setOpen(!open)}
      aria-label={`What's new — ${unreadCount} unread`}
      aria-expanded={open}
    >
      {children ?? "What's new"}
      {unreadCount > 0 && (
        <span data-herald-badge>{unreadCount}</span>
      )}
    </button>
  )
}
