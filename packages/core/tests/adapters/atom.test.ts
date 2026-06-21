import { describe, it, expect, vi } from 'vitest'
import { atomAdapter, HeraldAdapterError } from '../../src/index.js'

const sampleFeed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Example Feed</title>
  <entry>
    <id>tag:example.com,2024:1</id>
    <title>First post</title>
    <published>2024-01-15T10:00:00Z</published>
    <content type="html"><![CDATA[<p>Hello world</p>]]></content>
    <link rel="alternate" href="https://example.com/posts/1"/>
  </entry>
  <entry>
    <id>tag:example.com,2024:2</id>
    <title>Second post</title>
    <updated>2024-02-01T08:30:00Z</updated>
    <summary>Plain summary</summary>
    <link href="https://example.com/posts/2"/>
  </entry>
</feed>`

describe('atomAdapter()', () => {
  it('normalises Atom entries to HeraldEntry shape', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => sampleFeed,
    } as Response)

    const entries = await atomAdapter({ url: 'https://example.com/feed.atom' }).fetch()

    expect(entries).toHaveLength(2)
    expect(entries[0]).toMatchObject({
      id: 'tag:example.com,2024:1',
      title: 'First post',
      body: '<p>Hello world</p>',
      url: 'https://example.com/posts/1',
    })
    expect(entries[0]!.date).toBeInstanceOf(Date)
    expect(entries[1]).toMatchObject({
      id: 'tag:example.com,2024:2',
      title: 'Second post',
      body: 'Plain summary',
      url: 'https://example.com/posts/2',
    })
    expect(entries[1]!.date.toISOString()).toBe('2024-02-01T08:30:00.000Z')
  })

  it('returns empty array when the feed has no entries', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => '<feed xmlns="http://www.w3.org/2005/Atom"><title>Empty</title></feed>',
    } as Response)

    const entries = await atomAdapter({ url: 'https://example.com/feed.atom' }).fetch()
    expect(entries).toEqual([])
  })

  it('throws HeraldAdapterError on network failure', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network'))
    await expect(atomAdapter({ url: 'https://example.com/feed.atom' }).fetch())
      .rejects.toThrow(HeraldAdapterError)
  })

  it('throws HeraldAdapterError on non-ok response', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 } as Response)
    await expect(atomAdapter({ url: 'https://example.com/feed.atom' }).fetch())
      .rejects.toThrow(HeraldAdapterError)
  })

  it('returns empty array for unexpected non-Atom content', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => 'not xml at all',
    } as Response)

    const entries = await atomAdapter({ url: 'https://example.com/feed.atom' }).fetch()
    expect(entries).toEqual([])
  })
})
