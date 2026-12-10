import type { HeraldAdapter, HeraldEntry } from '../types.js'
import { HeraldAdapterError } from '../errors.js'
import { coerceDate } from '../dates.js'

export interface AtomAdapterOptions {
  /** URL of the Atom feed */
  url: string
}

/**
 * Fetch updates from any Atom syndication feed.
 *
 * @example
 * ```ts
 * herald({
 *   source: atomAdapter({ url: 'https://example.com/feed.atom' }),
 * })
 * ```
 */
export function atomAdapter(options: AtomAdapterOptions): HeraldAdapter {
  return {
    name: 'atom',
    async fetch(): Promise<HeraldEntry[]> {
      let res: Response
      try { res = await fetch(options.url) }
      catch (err) { throw new HeraldAdapterError('Network error fetching Atom feed', 'atom', err) }
      if (!res.ok) throw new HeraldAdapterError(`Atom fetch returned ${res.status}`, 'atom')
      const xml = await res.text()
      return parseAtomEntries(xml)
    },
  }
}

function parseAtomEntries(xml: string): HeraldEntry[] {
  const entries: HeraldEntry[] = []
  let index = 0
  for (const match of xml.matchAll(/<(?:\w+:)?entry\b[^>]*>([\s\S]*?)<\/(?:\w+:)?entry>/g)) {
    const block = match[1] ?? ''
    const id = extractTag(block, 'id')
    const title = extractTag(block, 'title') ?? 'Update'
    const link = extractAlternateLink(block)
    const dateStr = extractTag(block, 'published') ?? extractTag(block, 'updated')
    entries.push({
      id: id ?? link ?? String(index++),
      title,
      body: extractTag(block, 'content') ?? extractTag(block, 'summary') ?? '',
      date: coerceDate(dateStr, new Date()),
      ...(link ? { url: link } : {}),
    })
  }
  return entries
}

function extractTag(xml: string, tag: string): string | undefined {
  const match = xml.match(
    new RegExp(
      `<(?:\\w+:)?${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/(?:\\w+:)?${tag}>|<(?:\\w+:)?${tag}[^>]*>([\\s\\S]*?)<\\/(?:\\w+:)?${tag}>`,
    ),
  )
  return match?.[1]?.trim() ?? match?.[2]?.trim()
}

function extractAlternateLink(block: string): string | undefined {
  let fallback: string | undefined
  for (const match of block.matchAll(/<(?:\w+:)?link\b([^>]*)\/?>/g)) {
    const attrs = match[1] ?? ''
    const href = attrs.match(/href=["']([^"']*)["']/)?.[1]
    if (!href) continue
    const rel = attrs.match(/rel=["']([^"']*)["']/)?.[1]
    if (rel === 'alternate') return href
    fallback ??= href
  }
  return fallback
}
