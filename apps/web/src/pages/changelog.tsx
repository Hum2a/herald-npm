import { DocPage } from '../components/DocPage.js'
import { HeraldProvider, HeraldWidget } from '@herald/react'
import { jsonAdapter, localStorageSeen } from '@herald/core'

export default function ChangelogPage() {
  return (
    <DocPage
      title="Changelog"
      description="This page dogfoods Herald — release notes load from packages/core/src/releases/*.json via jsonAdapter."
    >
      <div className="demo-box">
        <div className="demo-label">HeraldWidget + jsonAdapter({`{ url: '/releases/0.0.1.json' }`})</div>
        <HeraldProvider config={{
          source: jsonAdapter({ url: '/releases/0.0.1.json' }),
          seen: localStorageSeen({ key: 'herald_docs_changelog' }),
        }}>
          <HeraldWidget variant="inline" />
        </HeraldProvider>
      </div>
    </DocPage>
  )
}
