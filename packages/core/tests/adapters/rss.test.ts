import { describe, it, expect, vi } from 'vitest'
import { rssAdapter, HeraldAdapterError } from '../../src/index.js'

const sampleFeed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Example Feed</title>
    <item>
      <title><![CDATA[First post]]></title>
      <guid>post-1</guid>
      <link>https://example.com/posts/1</link>
      <description><![CDATA[<p>Hello world</p>]]></description>
      <pubDate>Mon, 15 Jan 2024 10:00:00 GMT</pubDate>
    </item>
    <item>
      <title>Second post</title>
      <link>https://example.com/posts/2</link>
      <description>Plain summary</description>
      <pubDate>Tue, 01 Feb 2024 08:30:00 GMT</pubDate>
    </item>
    <item>
      <title>Untitled item</title>
      <description>No id or link</description>
    </item>
  </channel>
</rss>`

describe('rssAdapter()', () => {
  it('normalises RSS items to HeraldEntry shape', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => sampleFeed,
    } as Response)

    const entries = await rssAdapter({ url: 'https://example.com/feed.rss' }).fetch()

    expect(entries).toHaveLength(3)
    expect(entries[0]).toMatchObject({
      id: 'post-1',
      title: 'First post',
      body: '<p>Hello world</p>',
      url: 'https://example.com/posts/1',
    })
    expect(entries[0]!.date).toBeInstanceOf(Date)
    expect(entries[1]).toMatchObject({
      id: 'https://example.com/posts/2',
      title: 'Second post',
      body: 'Plain summary',
      url: 'https://example.com/posts/2',
    })
    expect(entries[2]).toMatchObject({
      id: '0',
      title: 'Untitled item',
      body: 'No id or link',
    })
    expect(entries[2]).not.toHaveProperty('url')
  })

  it('returns empty array when the feed has no items', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => '<rss version="2.0"><channel><title>Empty</title></channel></rss>',
    } as Response)

    const entries = await rssAdapter({ url: 'https://example.com/feed.rss' }).fetch()
    expect(entries).toEqual([])
  })

  it('throws HeraldAdapterError on network failure', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network'))
    await expect(rssAdapter({ url: 'https://example.com/feed.rss' }).fetch())
      .rejects.toThrow(HeraldAdapterError)
  })

  it('throws HeraldAdapterError on non-ok response', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 503 } as Response)
    await expect(rssAdapter({ url: 'https://example.com/feed.rss' }).fetch())
      .rejects.toThrow(HeraldAdapterError)
  })
})
