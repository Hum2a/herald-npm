import { DocPage } from '../../components/DocPage.js'
import { HeraldProvider, HeraldWidget } from '@techystuff/herald-react'
import { jsonAdapter, localStorageSeen } from '@techystuff/herald-core'

const variants = ['popover', 'modal', 'drawer', 'inline', 'banner'] as const

const demoEntries = [
  { id: 'ex-1', title: 'New dashboard', body: 'Redesigned analytics view.', date: new Date('2024-06-01'), tags: ['feature'] },
  { id: 'ex-2', title: 'Faster loads', body: 'Core bundle reduced by 40%.', date: new Date('2024-05-15'), tags: ['performance'] },
  { id: 'ex-3', title: 'Bug fix', body: 'Panel no longer closes on outside click.', date: new Date('2024-05-01'), tags: ['bugfix'] },
]

const source = jsonAdapter({ entries: demoEntries })

export default function ExamplesPage() {
  return (
    <DocPage title="Examples" description="Live Herald widgets. Click triggers to open panels and mark entries read.">
      {variants.map(variant => (
        <div key={variant} className="demo-box">
          <div className="demo-label">variant="{variant}"</div>
          <HeraldProvider config={{ source, seen: localStorageSeen() }}>
            <HeraldWidget variant={variant} />
          </HeraldProvider>
        </div>
      ))}
    </DocPage>
  )
}
