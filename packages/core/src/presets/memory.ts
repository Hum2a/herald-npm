import type { SeenAdapter } from '../types.js'

export function memorySeen(): SeenAdapter {
  const store = new Set<string>()
  return {
    get: (id: string): boolean => store.has(id),
    set: (id: string): void => { store.add(id) },
    getAll: (): string[] => [...store],
    clear: (): void => { store.clear() },
  }
}
