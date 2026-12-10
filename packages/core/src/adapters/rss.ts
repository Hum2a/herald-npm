import type { HeraldAdapter, HeraldEntry } from '../types.js'
import { HeraldAdapterError } from '../errors.js'
import { coerceDate } from '../dates.js'

/**
 * Options for {@link rssAdapter}.
 *
 * @example
 * ```ts
 * rssAdapter({ url: 'https://example.com/feed.xml' })
 * ```
 */
export interface RssAdapterOptions {
  /** Absolute URL of an RSS 2.0 feed. */
  url: string
}

/**
 * Fetch updates from any RSS 2.0 feed. Empty or unrecognised documents return `[]`.
 *
 * @example
 * ```ts
 * herald({
 *   source: rssAdapter({ url: 'https://example.com/feed.xml' }),
 * })
 * ```
 */
export function rssAdapter(options: RssAdapterOptions): HeraldAdapter {
  return {
    name: 'rss',
    async fetch(): Promise<HeraldEntry[]> {
      let res: Response
      try { res = await fetch(options.url) }
      catch (err) { throw new HeraldAdapterError(`Network error fetching RSS feed`, 'rss', err) }
      if (!res.ok) throw new HeraldAdapterError(`RSS fetch returned ${res.status}`, 'rss')
      const xml = await res.text()
      return parseRssItems(xml)
    },
  }
}

function parseRssItems(xml: string): HeraldEntry[] {
  const items: HeraldEntry[] = []
  let index = 0
  for (const match of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const block = match[1] ?? ''
    const title = extractTag(block, 'title') ?? 'Update'
    const guid = extractTag(block, 'guid')
    const link = extractTag(block, 'link')
    items.push({
      id: guid ?? link ?? String(index++),
      title,
      body: extractTag(block, 'description') ?? '',
      date: coerceDate(extractTag(block, 'pubDate'), new Date()),
      ...(link ? { url: link } : {}),
    })
  }
  return items
}

function extractTag(xml: string, tag: string): string | undefined {
  const match = xml.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>|<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`))
  return match?.[1]?.trim() ?? match?.[2]?.trim()
}
