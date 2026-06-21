import type { SeenAdapter } from '../types.js'

export interface LocalStorageSeenOptions {
  key?: string
}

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
