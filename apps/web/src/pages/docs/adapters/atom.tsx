import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'

export default function AtomAdapterPage() {
  return (
    <DocPage title="atomAdapter" description="Fetch updates from any Atom syndication feed. No auth for public feeds.">
      <h2>Options</h2>
      <CodeBlock>{`atomAdapter({ url: string })`}</CodeBlock>

      <h2>Usage</h2>
      <CodeBlock>{`import { herald, atomAdapter } from '@techystuff/herald-core'

const h = herald({
  source: atomAdapter({ url: 'https://example.com/feed.atom' }),
})

const unread = await h.getUnread()`}</CodeBlock>

      <h2>React</h2>
      <CodeBlock>{`import { HeraldProvider, HeraldWidget } from '@techystuff/herald-react'
import { atomAdapter } from '@techystuff/herald-core'

<HeraldProvider config={{
  source: atomAdapter({ url: 'https://example.com/feed.atom' }),
}}>
  <HeraldWidget />
</HeraldProvider>`}</CodeBlock>

      <h2>Mapping</h2>
      <p>Each <span className="inline-code">&lt;entry&gt;</span> maps via <span className="inline-code">id</span>, <span className="inline-code">title</span>, <span className="inline-code">content</span> or <span className="inline-code">summary</span>, and <span className="inline-code">published</span> or <span className="inline-code">updated</span>.</p>
    </DocPage>
  )
}
