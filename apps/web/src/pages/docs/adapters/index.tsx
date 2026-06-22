import { Link } from 'react-router-dom'
import { DocPage } from '../../../components/DocPage.js'

export default function AdaptersIndexPage() {
  return (
    <DocPage
      title="Adapters"
      description="Built-in content sources for Herald. Each implements HeraldAdapter and maps to HeraldEntry[]."
    >
      <div className="card-grid">
        <Link to="/docs/adapters/json" className="card">
          <h3>jsonAdapter</h3>
          <p>Static array or fetch JSON from a URL.</p>
        </Link>
        <Link to="/docs/adapters/github-releases" className="card">
          <h3>githubReleases</h3>
          <p>GitHub Releases API.</p>
        </Link>
        <Link to="/docs/adapters/rss" className="card">
          <h3>rssAdapter</h3>
          <p>Any RSS 2.0 feed.</p>
        </Link>
        <Link to="/docs/adapters/atom" className="card">
          <h3>atomAdapter</h3>
          <p>Any Atom syndication feed.</p>
        </Link>
        <Link to="/docs/adapters/custom" className="card">
          <h3>Custom adapter</h3>
          <p>Implement HeraldAdapter for any content source.</p>
        </Link>
      </div>
    </DocPage>
  )
}
