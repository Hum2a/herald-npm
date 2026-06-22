import { useMemo, useState } from 'react'
import { HeraldProvider, HeraldWidget, useHerald } from '@techystuff/herald-react'
import { jsonAdapter, memorySeen } from '@techystuff/herald-core'
import type { HeraldWidgetVariant } from '@techystuff/herald-react'
import pkg from '../package.json'

const variants: HeraldWidgetVariant[] = ['popover', 'modal', 'drawer', 'inline', 'banner']

const demoEntries = [
  {
    id: 'pg-1',
    title: 'Playground entry one',
    body: 'Rendered from the installed @techystuff/herald-react package.',
    date: new Date('2024-06-01'),
    tags: ['feature'],
    version: '1.0.0',
  },
  {
    id: 'pg-2',
    title: 'Playground entry two',
    body: 'Click an item to mark it seen. Use the controls below to reset state.',
    date: new Date('2024-05-15'),
    tags: ['docs'],
    version: '0.9.0',
  },
  {
    id: 'pg-3',
    title: 'Playground entry three',
    body: 'Switch variants to exercise each widget layout.',
    date: new Date('2024-05-01'),
    tags: ['test'],
    version: '0.8.0',
  },
]

function dependencyMode(spec: string): 'workspace' | 'packed' | 'registry' {
  if (spec.startsWith('file:')) return 'packed'
  if (spec === '*') return 'workspace'
  return 'registry'
}

function HeraldDebugPanel({ onResetSeen }: { onResetSeen: () => void }) {
  const { entries, unreadCount, isLoading, error, refetch } = useHerald()

  return (
    <section className="panel">
      <h2>Runtime state</h2>
      <dl className="stats">
        <div><dt>Loading</dt><dd>{isLoading ? 'yes' : 'no'}</dd></div>
        <div><dt>Entries</dt><dd>{entries.length}</dd></div>
        <div><dt>Unread</dt><dd>{unreadCount}</dd></div>
        <div><dt>Error</dt><dd>{error?.message ?? '—'}</dd></div>
      </dl>
      <div className="actions">
        <button type="button" onClick={() => void refetch()}>Refetch</button>
        <button type="button" onClick={onResetSeen}>Reset seen state</button>
      </div>
    </section>
  )
}

export default function App() {
  const [variant, setVariant] = useState<HeraldWidgetVariant>('popover')
  const [seenKey, setSeenKey] = useState(0)

  const coreSpec = pkg.dependencies['@techystuff/herald-core']
  const reactSpec = pkg.dependencies['@techystuff/herald-react']
  const installMode = dependencyMode(coreSpec)

  const heraldConfig = useMemo(
    () => ({
      source: jsonAdapter({ entries: demoEntries }),
      seen: memorySeen(),
    }),
    [seenKey],
  )

  const resetSeen = () => setSeenKey(k => k + 1)

  return (
    <div className="layout">
      <header className="header">
        <div>
          <p className="eyebrow">Consumer test app</p>
          <h1>Herald Playground</h1>
          <p className="lede">
            Exercises the installed packages the way a downstream app would — not the docs site source.
          </p>
        </div>
      </header>

      <section className="panel">
        <h2>Resolved dependencies</h2>
        <dl className="deps">
          <div>
            <dt>Install mode</dt>
            <dd>
              <span className={`badge badge-${installMode}`}>{installMode}</span>
            </dd>
          </div>
          <div><dt>@techystuff/herald-core</dt><dd><code>{coreSpec}</code></dd></div>
          <div><dt>@techystuff/herald-react</dt><dd><code>{reactSpec}</code></dd></div>
        </dl>
        <p className="hint">
          {installMode === 'workspace' && (
            <>Using workspace link. Run <code>npm run playground:install</code> to test packed tarballs (same bytes npm publish ships).</>
          )}
          {installMode === 'packed' && (
            <>Using packed tarballs from <code>apps/playground/vendor/</code>.</>
          )}
          {installMode === 'registry' && (
            <>Using semver from the registry. Run <code>npm install</code> in this app to refresh.</>
          )}
        </p>
      </section>

      <section className="panel">
        <h2>Widget preview</h2>
        <label className="field">
          <span>Variant</span>
          <select value={variant} onChange={e => setVariant(e.target.value as HeraldWidgetVariant)}>
            {variants.map(v => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </label>

        <div className="widget-stage">
          <HeraldProvider config={heraldConfig}>
            <HeraldWidget variant={variant} />
            <HeraldDebugPanel onResetSeen={resetSeen} />
          </HeraldProvider>
        </div>
      </section>
    </div>
  )
}
