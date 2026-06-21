import type { HeraldAdapter, HeraldEntry } from '../types.js'
import { HeraldAdapterError } from '../errors.js'

export interface JsonAdapterOptions {
  entries?: HeraldEntry[]
  url?: string
}

export function jsonAdapter(options: JsonAdapterOptions): HeraldAdapter {
  return {
    name: 'json',
    async fetch(): Promise<HeraldEntry[]> {
      if (options.entries) return options.entries
      if (options.url) {
        let res: Response
        try { res = await fetch(options.url) }
        catch (err) { throw new HeraldAdapterError(`Failed to fetch JSON from ${options.url}`, 'json', err) }
        if (!res.ok) throw new HeraldAdapterError(`JSON fetch returned ${res.status}`, 'json')
        const data = await res.json() as unknown
        if (!Array.isArray(data)) throw new HeraldAdapterError('JSON adapter expects an array', 'json')
        return (data as HeraldEntry[]).map(e => ({ ...e, date: new Date(e.date) }))
      }
      throw new HeraldAdapterError('jsonAdapter requires either entries or url', 'json')
    },
  }
}
