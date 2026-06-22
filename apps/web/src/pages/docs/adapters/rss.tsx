import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'

export default function RssAdapterPage() {
  return (
    <DocPage title="rssAdapter" description="Parse any RSS 2.0 feed into HeraldEntry[].">
      <h2>Options</h2>
      <CodeBlock>{`rssAdapter({ url: string })`}</CodeBlock>

      <h2>Usage</h2>
      <CodeBlock>{`import { herald, rssAdapter } from '@techystuff/herald-core'

const h = herald({
  source: rssAdapter({ url: 'https://example.com/feed.xml' }),
})`}</CodeBlock>

      <h2>React</h2>
      <CodeBlock>{`<HeraldProvider config={{
  source: rssAdapter({ url: 'https://example.com/feed.xml' }),
}}>
  <HeraldWidget />
</HeraldProvider>`}</CodeBlock>

      <h2>Mapping</h2>
      <p>Each <span className="inline-code">&lt;item&gt;</span> becomes an entry using <span className="inline-code">guid</span> or <span className="inline-code">link</span> as <span className="inline-code">id</span>, <span className="inline-code">description</span> as <span className="inline-code">body</span>.</p>
    </DocPage>
  )
}
