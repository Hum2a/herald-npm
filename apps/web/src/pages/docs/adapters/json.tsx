import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'
import { HeraldProvider, HeraldWidget } from '@techystuff/herald-react'
import { jsonAdapter, localStorageSeen } from '@techystuff/herald-core'

const demoEntries = [
  {
    id: 'json-demo-1',
    title: 'JSON adapter demo',
    body: 'Entries passed directly to jsonAdapter({ entries }).',
    date: new Date(),
    version: '1.0.0',
    tags: ['demo'],
  },
]

export default function JsonAdapterPage() {
  return (
    <DocPage title="jsonAdapter" description="Load HeraldEntry[] from an inline array or a JSON URL.">
      <h2>Options</h2>
      <CodeBlock>{`jsonAdapter({ entries?: HeraldEntry[] })
jsonAdapter({ url: string })`}</CodeBlock>

      <h2>Inline entries</h2>
      <CodeBlock>{`import { herald, jsonAdapter } from '@techystuff/herald-core'

const h = herald({
  source: jsonAdapter({
    entries: [
      { id: '1', title: 'Shipped', body: 'Details', date: new Date() },
    ],
  }),
})`}</CodeBlock>

      <h2>Fetch from URL</h2>
      <CodeBlock>{`const h = herald({
  source: jsonAdapter({ url: '/releases/0.0.1.json' }),
})`}</CodeBlock>

      <h2>React</h2>
      <CodeBlock>{`<HeraldProvider config={{ source: jsonAdapter({ entries }) }}>
  <HeraldWidget />
</HeraldProvider>`}</CodeBlock>

      <h2>Live preview</h2>
      <div className="demo-box">
        <div className="demo-label">jsonAdapter with inline entries</div>
        <HeraldProvider config={{ source: jsonAdapter({ entries: demoEntries }), seen: localStorageSeen() }}>
          <HeraldWidget variant="popover" />
        </HeraldProvider>
      </div>
    </DocPage>
  )
}
