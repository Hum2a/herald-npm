import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'

export default function MemorySeenPage() {
  return (
    <DocPage
      title="memorySeen"
      description="In-memory seen preset for tests and demos. Resets on page reload."
    >
      <CodeBlock>{`import { herald, memorySeen, jsonAdapter } from '@techystuff/herald-core'

const h = herald({
  source: jsonAdapter({ entries: [...] }),
  seen: memorySeen(),
})`}</CodeBlock>

      <p>
        Use in unit tests, Storybook, or the <span className="inline-code">apps/playground</span> app
        when you need isolated seen state without touching localStorage.
      </p>
    </DocPage>
  )
}
