import { DocPage } from '../../components/DocPage.js'
import { CodeBlock } from '../../components/CodeBlock.js'

export default function ApiReferencePage() {
  return (
    <DocPage title="API reference" description="TypeScript interfaces exported from @techystuff/herald-core and @techystuff/herald-react.">
      <h2>HeraldEntry</h2>
      <CodeBlock>{`interface HeraldEntry {
  id: string
  title: string
  body: string
  version?: string
  tags?: string[]
  date: Date
  url?: string
  image?: string
}`}</CodeBlock>

      <h2>HeraldAdapter</h2>
      <CodeBlock>{`interface HeraldAdapter {
  name?: string
  fetch(): Promise<HeraldEntry[]>
  poll?: {
    intervalMs: number
    onUpdate: (entries: HeraldEntry[]) => void
  }
}`}</CodeBlock>

      <h2>SeenAdapter</h2>
      <CodeBlock>{`interface SeenAdapter {
  get(id: string): Promise<boolean> | boolean
  set(id: string): Promise<void> | void
  getAll?(): Promise<string[]> | string[]
  clear?(): Promise<void> | void
}`}</CodeBlock>

      <h2>HeraldConfig</h2>
      <CodeBlock>{`interface HeraldConfig {
  source: HeraldAdapter
  seen?: SeenAdapter       // defaults to localStorageSeen()
  filter?: (entry: HeraldEntry) => boolean
  sort?: (a: HeraldEntry, b: HeraldEntry) => number
}`}</CodeBlock>

      <h2>HeraldInstance</h2>
      <CodeBlock>{`interface HeraldInstance {
  getEntries(): Promise<HeraldEntry[]>
  getUnread(): Promise<HeraldEntry[]>
  getUnreadCount(): Promise<number>
  markSeen(id: string): Promise<void>
  markAllSeen(): Promise<void>
  isSeen(id: string): Promise<boolean>
  dispose(): void
}`}</CodeBlock>
      <p>
        <span className="inline-code">dispose()</span> stops <span className="inline-code">source.poll</span>.
        Framework providers call it on unmount.
      </p>

      <h2>Errors</h2>
      <CodeBlock>{`class HeraldAdapterError extends Error
class HeraldConfigError extends Error`}</CodeBlock>

      <h2>React — HeraldProvider</h2>
      <CodeBlock>{`interface HeraldProviderProps {
  config: HeraldConfig
  children: React.ReactNode
}`}</CodeBlock>

      <h2>React — useHerald()</h2>
      <CodeBlock>{`interface UseHeraldReturn {
  entries: HeraldEntry[]
  unread: HeraldEntry[]
  unreadCount: number
  isLoading: boolean
  error: Error | null
  markSeen: (id: string) => void
  markAllSeen: () => void
  refetch: () => void
}`}</CodeBlock>

      <h2>React — components</h2>
      <CodeBlock>{`interface HeraldWidgetProps {
  variant?: 'modal' | 'drawer' | 'popover' | 'banner' | 'inline'
  trigger?: React.ReactNode
}

interface HeraldItemProps {
  entry: HeraldEntry
  unread?: boolean
  onSelect?: (id: string) => void
}`}</CodeBlock>
    </DocPage>
  )
}
