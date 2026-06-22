import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'

export default function LocalStoragePage() {
  return (
    <DocPage title="localStorage" description="Built-in preset. SSR-safe. No setup required.">
      <CodeBlock>{`import { herald, localStorageSeen } from '@techystuff/herald-core'

herald({
  seen: localStorageSeen(),
})

// Custom key:
herald({ seen: localStorageSeen({ key: 'my_app_seen' }) })`}</CodeBlock>
    </DocPage>
  )
}
