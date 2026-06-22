import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'

export default function CustomAdapterPage() {
  return (
    <DocPage
      title="Custom adapters"
      description="Implement HeraldAdapter to connect any content source."
    >
      <p>
        Any object with a <span className="inline-code">fetch()</span> method that returns{' '}
        <span className="inline-code">HeraldEntry[]</span> is a valid adapter.
      </p>

      <h2>Interface</h2>
      <CodeBlock>{`interface HeraldAdapter {
  name?: string
  fetch(): Promise<HeraldEntry[]>
}`}</CodeBlock>

      <h2>Minimal example</h2>
      <CodeBlock>{`import type { HeraldAdapter, HeraldEntry } from '@techystuff/herald-core'

export function myAdapter(): HeraldAdapter {
  return {
    name: 'my-adapter',
    async fetch(): Promise<HeraldEntry[]> {
      const data = await myApi.getChangelog()
      return data.map(item => ({
        id: item.slug,
        title: item.title,
        body: item.content,
        date: new Date(item.publishedAt),
      }))
    },
  }
}`}</CodeBlock>

      <h2>Error handling</h2>
      <p>Throw <span className="inline-code">HeraldAdapterError</span> on fetch failures:</p>
      <CodeBlock>{`import { HeraldAdapterError } from '@techystuff/herald-core'

try {
  const res = await fetch(url)
  if (!res.ok) throw new HeraldAdapterError(\`Returned \${res.status}\`, 'my-adapter')
} catch (err) {
  throw new HeraldAdapterError('Network error', 'my-adapter', err)
}`}</CodeBlock>

      <h2>Built-in adapters</h2>
      <p>Herald ships jsonAdapter, githubReleases, rssAdapter, and atomAdapter — see the Adapters section for per-adapter options.</p>
    </DocPage>
  )
}
