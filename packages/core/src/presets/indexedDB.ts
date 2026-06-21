import type { SeenAdapter } from '../types.js'

export interface IndexedDBSeenOptions {
  /** IndexedDB database name */
  dbName?: string
  /** Object store name within the database */
  storeName?: string
}

function isAvailable(): boolean {
  return typeof indexedDB !== 'undefined'
}

function openDatabase(dbName: string, storeName: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'))
  })
}

function runTransaction<T>(
  db: IDBDatabase,
  storeName: string,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode)
    const store = tx.objectStore(storeName)
    const request = run(store)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
  })
}

/**
 * Persist seen state in IndexedDB. SSR-safe — returns false and no-ops when
 * IndexedDB is unavailable (server render, tests without a polyfill).
 *
 * Prefer this over localStorage when seen ID lists may grow large.
 *
 * @example
 * ```ts
 * herald({
 *   seen: indexedDBSeen(),
 * })
 * ```
 */
export function indexedDBSeen(options: IndexedDBSeenOptions = {}): SeenAdapter {
  const dbName = options.dbName ?? 'herald_seen'
  const storeName = options.storeName ?? 'seen'
  let dbPromise: Promise<IDBDatabase> | null = null

  function getDb(): Promise<IDBDatabase | null> {
    if (!isAvailable()) return Promise.resolve(null)
    dbPromise ??= openDatabase(dbName, storeName)
    return dbPromise
  }

  return {
    async get(id: string): Promise<boolean> {
      const db = await getDb()
      if (!db) return false
      const record = await runTransaction<{ id: string } | undefined>(db, storeName, 'readonly', store =>
        store.get(id),
      )
      return !!record
    },

    async set(id: string): Promise<void> {
      const db = await getDb()
      if (!db) return
      await runTransaction(db, storeName, 'readwrite', store => store.put({ id }))
    },

    async getAll(): Promise<string[]> {
      const db = await getDb()
      if (!db) return []
      const records = await runTransaction<Array<{ id: string }>>(db, storeName, 'readonly', store =>
        store.getAll(),
      )
      return records.map(record => record.id)
    },

    async clear(): Promise<void> {
      const db = await getDb()
      if (!db) return
      await runTransaction(db, storeName, 'readwrite', store => store.clear())
    },
  }
}
