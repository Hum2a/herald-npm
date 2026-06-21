import { useHeraldUi } from './HeraldRoot.js'
import type { HeraldPanelProps } from './types.js'

/**
 * Panel shell shown when the trigger is open. Renders `data-herald-panel`.
 *
 * @example
 * ```tsx
 * <HeraldPanel>
 *   <ul data-herald-list>{entries.map(...)}</ul>
 * </HeraldPanel>
 * ```
 */
export function HeraldPanel({ children }: HeraldPanelProps) {
  const { open } = useHeraldUi()
  if (!open) return null

  return (
    <div data-herald-panel role="dialog" aria-label="What's new">
      {children}
    </div>
  )
}
