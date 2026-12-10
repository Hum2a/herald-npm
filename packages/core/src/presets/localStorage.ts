import type { SeenAdapter } from '../types.js'

/**
 * Options for {@link localStorageSeen}.
 *
 * @example
 * ```ts
 * localStorageSeen({ key: 'acme_seen' })
 * ```
 */
export interface LocalStorageSeenOptions {
  /** Storage key. Defaults to `herald_seen`. */
  key?: string
}

/**
 * Persist seen ids in `localStorage`. SSR-safe: reads return `false` and writes
 * no-op when `window` is unavailable.
 *
 * @example
 * ```ts
 * herald({ source, seen: localStorageSeen() })
 * ```
 */
export function localStorageSeen(options: LocalStorageSeenOptions = {}): SeenAdapter {
  const key = options.key ?? 'herald_seen'

  function isAvailable(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  }

  function getSeenIds(): Set<string> {
    if (!isAvailable()) return new Set()
    try {
      const raw = localStorage.getItem(key)
      return new Set(raw ? (JSON.parse(raw) as string[]) : [])
    } catch {
      return new Set()
    }
  }

  function saveSeenIds(ids: Set<string>): void {
    if (!isAvailable()) return
    localStorage.setItem(key, JSON.stringify([...ids]))
  }

  return {
    get(id: string): boolean { return getSeenIds().has(id) },
    set(id: string): void { const ids = getSeenIds(); ids.add(id); saveSeenIds(ids) },
    getAll(): string[] { return [...getSeenIds()] },
    clear(): void { if (isAvailable()) localStorage.removeItem(key) },
  }
}
