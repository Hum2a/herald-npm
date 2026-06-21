import { useState } from 'react'
import { useHerald } from './useHerald.js'
import type { HeraldWidgetProps } from './types.js'

/**
 * Drop-in Herald widget. Wrap with <HeraldProvider> first.
 *
 * @example
 * ```tsx
 * <HeraldProvider config={{ source: githubReleases({ repo: 'user/repo' }) }}>
 *   <HeraldWidget variant="popover" />
 * </HeraldProvider>
 * ```
 */
export function HeraldWidget({ variant = 'popover', trigger }: HeraldWidgetProps) {
  const { entries, unreadCount, markSeen, markAllSeen, isLoading } = useHerald()
  const [open, setOpen] = useState(false)

  return (
    <div data-herald-widget data-variant={variant}>
      <button
        data-herald-trigger
        onClick={() => setOpen(o => !o)}
        aria-label={`What's new — ${unreadCount} unread`}
      >
        {trigger ?? "What's new"}
        {unreadCount > 0 && (
          <span data-herald-badge>{unreadCount}</span>
        )}
      </button>

      {open && (
        <div data-herald-panel role="dialog" aria-label="What's new">
          <div data-herald-panel-header>
            <span>What's new</span>
            <button onClick={markAllSeen}>Mark all read</button>
            <button onClick={() => setOpen(false)} aria-label="Close">✕</button>
          </div>

          {isLoading && <div data-herald-loading>Loading…</div>}

          <ul data-herald-list>
            {entries.map(entry => (
              <li
                key={entry.id}
                data-herald-item
                data-unread={unreadCount > 0}
                onClick={() => markSeen(entry.id)}
              >
                {entry.version && <span data-herald-version>{entry.version}</span>}
                <h3 data-herald-title>{entry.title}</h3>
                <p data-herald-date>{entry.date.toLocaleDateString()}</p>
                <div data-herald-body>{entry.body}</div>
                {entry.tags?.map(tag => (
                  <span key={tag} data-herald-tag>{tag}</span>
                ))}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
