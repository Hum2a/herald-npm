import { HeraldRoot } from './HeraldRoot.js'
import { HeraldTrigger } from './HeraldTrigger.js'
import { HeraldPanel } from './HeraldPanel.js'
import { HeraldItem } from './HeraldItem.js'
import { useHerald } from './useHerald.js'
import { useHeraldUi } from './HeraldRoot.js'
import type { HeraldWidgetProps } from './types.js'

function HeraldPanelHeader() {
  const { setOpen } = useHeraldUi()
  const { markAllSeen } = useHerald()

  return (
    <div data-herald-panel-header>
      <span>What's new</span>
      <button type="button" onClick={markAllSeen}>Mark all read</button>
      <button type="button" onClick={() => setOpen(false)} aria-label="Close">✕</button>
    </div>
  )
}

/**
 * Drop-in Herald widget. Wrap with `<HeraldProvider>` first.
 *
 * @example
 * ```tsx
 * <HeraldProvider config={{ source: githubReleases({ repo: 'user/repo' }) }}>
 *   <HeraldWidget variant="popover" />
 * </HeraldProvider>
 * ```
 */
export function HeraldWidget({ variant = 'popover', trigger }: HeraldWidgetProps) {
  const { entries, unread, isLoading } = useHerald()
  const unreadIds = new Set(unread.map(entry => entry.id))

  return (
    <HeraldRoot variant={variant}>
      <HeraldTrigger>{trigger}</HeraldTrigger>
      <HeraldPanel>
        <HeraldPanelHeader />
        {isLoading && <div data-herald-loading>Loading…</div>}
        <ul data-herald-list>
          {entries.map(entry => (
            <HeraldItem
              key={entry.id}
              entry={entry}
              unread={unreadIds.has(entry.id)}
            />
          ))}
        </ul>
      </HeraldPanel>
    </HeraldRoot>
  )
}
