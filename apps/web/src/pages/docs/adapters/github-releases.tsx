import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'

export default function GitHubReleasesAdapterPage() {
  return (
    <DocPage title="githubReleases" description="Fetch releases from the GitHub Releases API.">
      <h2>Options</h2>
      <CodeBlock>{`githubReleases({
  repo: string       // 'owner/name'
  token?: string     // for private repos or higher rate limits
  limit?: number     // default 20
})`}</CodeBlock>

      <h2>Usage</h2>
      <CodeBlock>{`import { herald, githubReleases, localStorageSeen } from '@techystuff/herald-core'

const h = herald({
  source: githubReleases({ repo: 'your-org/your-repo' }),
  seen: localStorageSeen(),
})

const unread = await h.getUnread()`}</CodeBlock>

      <h2>React</h2>
      <CodeBlock>{`import { HeraldProvider, HeraldWidget } from '@techystuff/herald-react'
import { githubReleases } from '@techystuff/herald-core'

<HeraldProvider config={{
  source: githubReleases({ repo: 'your-org/your-repo' }),
}}>
  <HeraldWidget />
</HeraldProvider>`}</CodeBlock>

      <h2>Mapping</h2>
      <p>Each GitHub release maps to a <span className="inline-code">HeraldEntry</span> with <span className="inline-code">version</span> set to <span className="inline-code">tag_name</span>, drafts and prereleases filtered out.</p>
    </DocPage>
  )
}
