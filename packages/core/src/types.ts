/**
 * A single changelog or update entry normalised from any source.
 *
 * @example
 * ```ts
 * const entry: HeraldEntry = {
 *   id: 'v1.2.0',
 *   title: 'Faster startup',
 *   body: 'Cold start is now under 200ms.',
 *   version: '1.2.0',
 *   date: new Date('2026-06-01'),
 * }
 * ```
 */
export interface HeraldEntry {
  /** Stable unique identifier — must not change between fetches */
  id: string
  /** Short headline for the update */
  title: string
  /** Full description, markdown supported */
  body: string
  /** Semver string e.g. "2.1.0" */
  version?: string
  /** Categorisation tags e.g. ["feature", "bugfix"] */
  tags?: string[]
  /** Publication date */
  date: Date
  /** Link to full release notes or external post */
  url?: string
  /** Optional header image URL */
  image?: string
}

/**
 * Contract for any Herald content source adapter.
 * Implement this to connect Herald to any data source.
 *
 * @example
 * ```ts
 * const source: HeraldAdapter = {
 *   name: 'static',
 *   async fetch() {
 *     return [{ id: '1', title: 'Hello', body: '', date: new Date() }]
 *   },
 * }
 * ```
 */
export interface HeraldAdapter {
  /** Human-readable adapter name, used in error messages */
  name?: string
  /** Fetch and return normalised entries */
  fetch(): Promise<HeraldEntry[]>
  /**
   * When set, `herald()` refetches on this interval and passes the sorted
   * entries to `onUpdate`. Call `instance.dispose()` to stop the timer.
   */
  poll?: {
    intervalMs: number
    onUpdate: (entries: HeraldEntry[]) => void
  }
}

/**
 * Contract for per-user seen/unseen state storage.
 * Implement this to persist seen state in any backend.
 *
 * @example localStorage (built-in preset)
 * ```ts
 * herald({ seen: localStorageSeen() })
 * ```
 *
 * @example Custom backend (Next.js + Prisma)
 * ```ts
 * herald({
 *   seen: {
 *     get: async (id) => !!(await prisma.seenEntry.findUnique({
 *       where: { userId_entryId: { userId, entryId: id } }
 *     })),
 *     set: async (id) => prisma.seenEntry.create({
 *       data: { userId, entryId: id }
 *     })
 *   }
 * })
 * ```
 */
export interface SeenAdapter {
  get(id: string): Promise<boolean> | boolean
  set(id: string): Promise<void> | void
  /** Optional: retrieve all seen IDs for bulk operations */
  getAll?(): Promise<string[]> | string[]
  /** Optional: clear all seen state */
  clear?(): Promise<void> | void
}

/**
 * Full Herald configuration object.
 *
 * @example
 * ```ts
 * const config: HeraldConfig = {
 *   source: jsonAdapter({ entries: [] }),
 *   seen: memorySeen(),
 * }
 * ```
 */
export interface HeraldConfig {
  /** Content source adapter */
  source: HeraldAdapter
  /** Seen state adapter. Defaults to localStorage if omitted. */
  seen?: SeenAdapter
  /** Filter entries before they are returned */
  filter?: (entry: HeraldEntry) => boolean
  /** Sort entries. Defaults to descending by date. */
  sort?: (a: HeraldEntry, b: HeraldEntry) => number
}

/**
 * The resolved Herald instance returned by `herald()`.
 *
 * @example
 * ```ts
 * const updates = herald({ source, seen: memorySeen() })
 * const unread = await updates.getUnread()
 * updates.dispose()
 * ```
 */
export interface HeraldInstance {
  getEntries(): Promise<HeraldEntry[]>
  getUnread(): Promise<HeraldEntry[]>
  getUnreadCount(): Promise<number>
  markSeen(id: string): Promise<void>
  markAllSeen(): Promise<void>
  isSeen(id: string): Promise<boolean>
  /** Stop adapter polling. Safe to call more than once. */
  dispose(): void
}
