import { DocPage } from '../../components/DocPage.js'
import { CodeBlock } from '../../components/CodeBlock.js'

export default function SveltePage() {
  return (
    <DocPage title="Svelte" description="Svelte 5 components, stores, and a headless heraldStore.">
      <h2>Install</h2>
      <CodeBlock>{`npm install @techystuff/herald-svelte @techystuff/herald-core`}</CodeBlock>
      <p>Peer dependency: Svelte 5. The package is ESM-only.</p>

      <h2>Widget</h2>
      <CodeBlock>{`<script lang="ts">
  import { HeraldProvider, HeraldWidget } from '@techystuff/herald-svelte'
  import { githubReleases, localStorageSeen } from '@techystuff/herald-core'

  const config = {
    source: githubReleases({ repo: 'your-org/your-repo' }),
    seen: localStorageSeen(),
  }
</script>

<HeraldProvider {config}>
  <HeraldWidget variant="popover" />
</HeraldProvider>`}</CodeBlock>

      <h2>useHerald and heraldStore</h2>
      <p>
        Inside a component, <span className="inline-code">useHerald()</span> returns Svelte stores.
        Outside the component tree, <span className="inline-code">heraldStore(config)</span> returns the same stores plus{' '}
        <span className="inline-code">destroy()</span>, which stops polling.
      </p>
      <CodeBlock>{`const updates = heraldStore({ source, seen: memorySeen() })
updates.entries.subscribe((entries) => console.log(entries.length))
updates.destroy()`}</CodeBlock>

      <h2>Composition</h2>
      <p>
        <span className="inline-code">HeraldRoot</span>, <span className="inline-code">HeraldTrigger</span>,{' '}
        <span className="inline-code">HeraldPanel</span>, <span className="inline-code">HeraldItem</span>, and{' '}
        <span className="inline-code">useHeraldUi()</span> share the React attribute contract.
      </p>
    </DocPage>
  )
}
