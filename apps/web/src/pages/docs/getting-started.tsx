import { DocPage } from '../../components/DocPage.js'
import { CodeBlock } from '../../components/CodeBlock.js'
import { HeraldProvider, HeraldWidget } from '@techystuff/herald-react'
import { jsonAdapter, localStorageSeen } from '@techystuff/herald-core'

const demoSource = jsonAdapter({
  entries: [
    {
      id: 'getting-started-demo',
      title: 'Your first Herald entry',
      body: 'This widget is powered by jsonAdapter with inline entries.',
      date: new Date(),
      tags: ['demo'],
    },
  ],
})

export default function GettingStartedPage() {
  return (
    <DocPage
      title="Getting started"
      description="Install Herald and show your first update in under five minutes."
    >
      <h2>1. Install</h2>
      <CodeBlock>{`npm install @techystuff/herald-core @techystuff/herald-react`}</CodeBlock>

      <h2>2. Add a content source</h2>
      <p>Pick an adapter. Inline JSON is the fastest way to start:</p>
      <CodeBlock>{`import { herald, jsonAdapter, localStorageSeen } from '@techystuff/herald-core'

const h = herald({
  source: jsonAdapter({
    entries: [
      {
        id: 'v1-launch',
        title: 'Welcome to Herald',
        body: 'Your first update entry.',
        date: new Date(),
        tags: ['launch'],
      },
    ],
  }),
  seen: localStorageSeen(),
})

const unread = await h.getUnread()
console.log(unread.length)`}</CodeBlock>

      <h2>3. Drop in the React widget</h2>
      <p>
        <span className="inline-code">seen</span> is optional — Herald defaults to{' '}
        <span className="inline-code">localStorageSeen()</span> when omitted.
      </p>
      <CodeBlock>{`import { HeraldProvider, HeraldWidget } from '@techystuff/herald-react'
import { jsonAdapter, localStorageSeen } from '@techystuff/herald-core'

export function App() {
  return (
    <HeraldProvider config={{
      source: jsonAdapter({ entries: [...] }),
      seen: localStorageSeen(),
    }}>
      <HeraldWidget variant="popover" />
    </HeraldProvider>
  )
}`}</CodeBlock>

      <h2>Vue</h2>
      <CodeBlock>{`npm install @techystuff/herald-vue @techystuff/herald-core`}</CodeBlock>
      <p>See the <a href="/docs/vue">Vue guide</a> for <span className="inline-code">HeraldProvider</span> and <span className="inline-code">useHerald()</span>.</p>

      <h2>Svelte</h2>
      <CodeBlock>{`npm install @techystuff/herald-svelte @techystuff/herald-core`}</CodeBlock>
      <p>See the <a href="/docs/svelte">Svelte guide</a>. The package targets Svelte 5 and is ESM-only.</p>

      <h2>4. Try it live</h2>
      <div className="demo-box">
        <div className="demo-label">Interactive preview</div>
        <HeraldProvider config={{ source: demoSource, seen: localStorageSeen() }}>
          <HeraldWidget />
        </HeraldProvider>
      </div>

      <h2>Core concepts</h2>
      <ul>
        <li><strong>HeraldAdapter</strong> — fetches and normalises entries from any source</li>
        <li><strong>SeenAdapter</strong> — persists which entries the user has read</li>
        <li><strong>HeraldEntry</strong> — canonical shape every adapter maps to</li>
        <li><strong>herald()</strong> — single entry point that wires source + seen state together</li>
      </ul>
    </DocPage>
  )
}
