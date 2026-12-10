import type { SeenAdapter } from '../types.js'

/**
 * In-memory seen state. Resets when the page or process reloads. Use this in tests.
 *
 * @example
 * ```ts
 * herald({ source, seen: memorySeen() })
 * ```
 */
export function memorySeen(): SeenAdapter {
  const store = new Set<string>()
  return {
    get: (id: string): boolean => store.has(id),
    set: (id: string): void => { store.add(id) },
    getAll: (): string[] => [...store],
    clear: (): void => { store.clear() },
  }
}
