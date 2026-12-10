import type { HeraldAdapter, HeraldEntry } from '../types.js'
import { HeraldAdapterError } from '../errors.js'
import { coerceDate } from '../dates.js'

/**
 * Loose entry accepted by `jsonAdapter`. `date` may be a `Date` or an ISO string.
 */
export interface JsonHeraldEntryInput {
  id: string
  title: string
  body?: string
  version?: string
  tags?: string[]
  date: Date | string | number
  url?: string
  image?: string
}

/**
 * Options for {@link jsonAdapter}.
 *
 * @example
 * ```ts
 * jsonAdapter({
 *   entries: [{ id: '1', title: 'Hello', body: 'World', date: '2026-01-01' }],
 * })
 * ```
 */
export interface JsonAdapterOptions {
  /** Inline entries. Takes precedence over `url` when both are set. */
  entries?: readonly JsonHeraldEntryInput[]
  /** URL that returns a JSON array of entries. */
  url?: string
}

function normalizeEntry(raw: unknown, index: number): HeraldEntry {
  if (!raw || typeof raw !== 'object') {
    throw new HeraldAdapterError(`Entry at index ${index} is not an object`, 'json')
  }
  const entry = raw as Record<string, unknown>
  if (typeof entry.id !== 'string' || entry.id.length === 0) {
    throw new HeraldAdapterError(`Entry at index ${index} is missing a string id`, 'json')
  }
  if (typeof entry.title !== 'string') {
    throw new HeraldAdapterError(`Entry "${entry.id}" is missing a title`, 'json')
  }
  const date = coerceDate(entry.date, new Date(Number.NaN))
  if (Number.isNaN(date.getTime())) {
    throw new HeraldAdapterError(`Entry "${entry.id}" has an invalid date`, 'json')
  }
  const tags = Array.isArray(entry.tags)
    ? entry.tags.filter((tag): tag is string => typeof tag === 'string')
    : undefined

  return {
    id: entry.id,
    title: entry.title,
    body: typeof entry.body === 'string' ? entry.body : '',
    date,
    ...(typeof entry.version === 'string' ? { version: entry.version } : {}),
    ...(tags ? { tags } : {}),
    ...(typeof entry.url === 'string' ? { url: entry.url } : {}),
    ...(typeof entry.image === 'string' ? { image: entry.image } : {}),
  }
}

/**
 * Read updates from an inline array or a JSON URL.
 *
 * @example
 * ```ts
 * herald({
 *   source: jsonAdapter({ url: 'https://example.com/changelog.json' }),
 * })
 * ```
 */
export function jsonAdapter(options: JsonAdapterOptions): HeraldAdapter {
  return {
    name: 'json',
    async fetch(): Promise<HeraldEntry[]> {
      if (options.entries) {
        return options.entries.map((entry, index) => normalizeEntry(entry, index))
      }
      if (options.url) {
        let res: Response
        try {
          res = await fetch(options.url)
        } catch (err) {
          throw new HeraldAdapterError(`Failed to fetch JSON from ${options.url}`, 'json', err)
        }
        if (!res.ok) throw new HeraldAdapterError(`JSON fetch returned ${res.status}`, 'json')
        const data: unknown = await res.json()
        if (!Array.isArray(data)) throw new HeraldAdapterError('JSON adapter expects an array', 'json')
        return data.map((entry, index) => normalizeEntry(entry, index))
      }
      throw new HeraldAdapterError('jsonAdapter requires either entries or url', 'json')
    },
  }
}
