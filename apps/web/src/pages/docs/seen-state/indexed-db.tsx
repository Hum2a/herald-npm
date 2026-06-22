import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'

export default function IndexedDBPage() {
  return (
    <DocPage
      title="IndexedDB"
      description="Built-in preset for larger seen-ID lists. Async API, SSR-safe."
    >
      <CodeBlock>{`import { herald, indexedDBSeen } from '@techystuff/herald-core'

herald({
  seen: indexedDBSeen(),
})

// Custom database / store names:
herald({ seen: indexedDBSeen({ dbName: 'my_app', storeName: 'herald_seen' }) })`}</CodeBlock>
    </DocPage>
  )
}
