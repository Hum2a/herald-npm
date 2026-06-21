/**
 * Docs page for the Atom adapter.
 * Wired into routing when the docs site (Prompt Kit 05) adds React Router.
 */
export default function AtomAdapterPage() {
  const example = `import { herald, atomAdapter } from '@herald/core'

const h = herald({
  source: atomAdapter({ url: 'https://example.com/feed.atom' }),
})

const unread = await h.getUnread()`

  const reactExample = `import { HeraldProvider, HeraldWidget } from '@herald/react'
import { atomAdapter } from '@herald/core'

<HeraldProvider config={{
  source: atomAdapter({ url: 'https://example.com/feed.atom' }),
}}>
  <HeraldWidget />
</HeraldProvider>`

  return (
    <article>
      <h1>Atom adapter</h1>
      <p>
        Fetch updates from any Atom syndication feed. No auth required for public feeds.
      </p>

      <h2>Options</h2>
      <pre><code>{`atomAdapter({ url: string })`}</code></pre>

      <h2>Basic usage</h2>
      <pre><code>{example}</code></pre>

      <h2>React</h2>
      <pre><code>{reactExample}</code></pre>

      <h2>Live preview</h2>
      <p>
        Point at any public Atom feed URL. Herald maps each <code>&lt;entry&gt;</code> to a{' '}
        <code>HeraldEntry</code> using <code>id</code>, <code>title</code>, <code>content</code> or{' '}
        <code>summary</code>, and <code>published</code> or <code>updated</code>.
      </p>
    </article>
  )
}
