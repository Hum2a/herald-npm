import type { HeraldConfig, HeraldEntry, HeraldInstance } from './types.js'
import { HeraldConfigError } from './errors.js'
import { localStorageSeen } from './presets/localStorage.js'

function defaultSort(a: HeraldEntry, b: HeraldEntry): number {
  return b.date.getTime() - a.date.getTime()
}

/**
 * Initialise a Herald instance.
 *
 * @example
 * ```ts
 * const h = herald({
 *   source: githubReleases({ repo: 'user/repo' }),
 *   seen: localStorageSeen(),
 * })
 *
 * const unread = await h.getUnread()
 * ```
 */
export function herald(config: HeraldConfig): HeraldInstance {
  if (!config.source) {
    throw new HeraldConfigError('herald() requires a source adapter.')
  }

  const seen = config.seen ?? localStorageSeen()
  const sort = config.sort ?? defaultSort
  const filter = config.filter ?? (() => true)

  async function getEntries(): Promise<HeraldEntry[]> {
    const raw = await config.source.fetch()
    return raw.filter(filter).sort(sort)
  }

  async function getUnread(): Promise<HeraldEntry[]> {
    const entries = await getEntries()
    const seenResults = await Promise.all(entries.map(e => seen.get(e.id)))
    return entries.filter((_, i) => !seenResults[i])
  }

  async function getUnreadCount(): Promise<number> {
    return (await getUnread()).length
  }

  async function markSeen(id: string): Promise<void> {
    await seen.set(id)
  }

  async function markAllSeen(): Promise<void> {
    const entries = await getEntries()
    await Promise.all(entries.map(e => seen.set(e.id)))
  }

  async function isSeen(id: string): Promise<boolean> {
    return seen.get(id)
  }

  let disposed = false
  let timer: ReturnType<typeof setInterval> | undefined
  const poll = config.source.poll
  if (poll && Number.isFinite(poll.intervalMs) && poll.intervalMs > 0) {
    const intervalMs = poll.intervalMs
    const onUpdate = poll.onUpdate
    timer = setInterval(() => {
      void getEntries()
        .then(entries => {
          if (!disposed) onUpdate(entries)
        })
        .catch(() => {
          // The next getEntries() / getUnread() call surfaces the same failure.
        })
    }, intervalMs)
    if (typeof timer === 'object' && 'unref' in timer) timer.unref()
  }

  function dispose(): void {
    disposed = true
    if (timer) clearInterval(timer)
    timer = undefined
  }

  return { getEntries, getUnread, getUnreadCount, markSeen, markAllSeen, isSeen, dispose }
}
