import { useHerald } from './useHerald.js'
import type { HeraldItemProps } from './types.js'

/**
 * Single update entry. Renders `data-herald-item` and marks seen on click.
 *
 * @example
 * ```tsx
 * {entries.map(entry => (
 *   <HeraldItem key={entry.id} entry={entry} unread={unreadIds.has(entry.id)} />
 * ))}
 * ```
 */
export function HeraldItem({ entry, unread = false, onSelect }: HeraldItemProps) {
  const { markSeen } = useHerald()

  return (
    <li
      data-herald-item
      data-unread={unread}
      onClick={() => {
        markSeen(entry.id)
        onSelect?.(entry.id)
      }}
    >
      {entry.image && <img data-herald-image src={entry.image} alt="" />}
      {entry.version && <span data-herald-version>{entry.version}</span>}
      <h3 data-herald-title>{entry.title}</h3>
      <p data-herald-date>{entry.date.toLocaleDateString()}</p>
      <div data-herald-body>{entry.body}</div>
      {entry.tags?.map(tag => (
        <span key={tag} data-herald-tag>{tag}</span>
      ))}
    </li>
  )
}
