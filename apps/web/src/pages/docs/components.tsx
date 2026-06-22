import { DocPage } from '../../components/DocPage.js'
import { CodeBlock } from '../../components/CodeBlock.js'

export default function ComponentsPage() {
  return (
    <DocPage title="React components" description="Drop-in widget or composable primitives.">
      <h2>HeraldProvider</h2>
      <p>
        Accepts a <span className="inline-code">config</span> object and calls{' '}
        <span className="inline-code">herald(config)</span> internally. You do not pass a pre-built instance.
      </p>
      <CodeBlock>{`interface HeraldProviderProps {
  config: HeraldConfig
  children: React.ReactNode
}`}</CodeBlock>

      <h2>useHerald</h2>
      <CodeBlock>{`const {
  entries,       // HeraldEntry[]
  unread,        // HeraldEntry[]
  unreadCount,   // number
  isLoading,
  error,
  markSeen,      // (id: string) => void
  markAllSeen,   // () => void
  refetch,
} = useHerald()`}</CodeBlock>

      <h2>useHeraldUi</h2>
      <p>Read and control panel open state inside <span className="inline-code">HeraldRoot</span>:</p>
      <CodeBlock>{`const { open, setOpen } = useHeraldUi()`}</CodeBlock>

      <h2>HeraldWidget</h2>
      <p>Works with zero props. Defaults to <span className="inline-code">variant="popover"</span>.</p>
      <CodeBlock>{`interface HeraldWidgetProps {
  variant?: 'modal' | 'drawer' | 'popover' | 'banner' | 'inline'
  trigger?: React.ReactNode
}`}</CodeBlock>

      <h2>Composition primitives</h2>
      <CodeBlock>{`<HeraldRoot variant="drawer">
  <HeraldTrigger>Updates</HeraldTrigger>
  <HeraldPanel>
    <ul data-herald-list>
      {entries.map(entry => (
        <HeraldItem
          key={entry.id}
          entry={entry}
          unread={unreadIds.has(entry.id)}
          onSelect={markSeen}
        />
      ))}
    </ul>
  </HeraldPanel>
</HeraldRoot>`}</CodeBlock>

      <h2>data-herald-* attributes</h2>
      <ul>
        <li><span className="inline-code">data-herald-widget</span> — root container</li>
        <li><span className="inline-code">data-variant</span> — layout mode (CSS-driven)</li>
        <li><span className="inline-code">data-herald-trigger</span> — open button</li>
        <li><span className="inline-code">data-herald-badge</span> — unread count</li>
        <li><span className="inline-code">data-herald-panel</span> — entry list panel</li>
        <li><span className="inline-code">data-herald-item</span> — single entry (<span className="inline-code">data-unread="true"</span> when unread)</li>
        <li><span className="inline-code">data-herald-title</span>, <span className="inline-code">data-herald-body</span>, <span className="inline-code">data-herald-date</span>, <span className="inline-code">data-herald-version</span></li>
      </ul>
      <p>See <a href="/docs/styling">Styling</a> for CSS examples.</p>
    </DocPage>
  )
}
