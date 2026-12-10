import { Link } from 'react-router-dom'
import { CodeBlock } from '../components/CodeBlock.js'

export default function LandingPage() {
  return (
    <div className="hero">
      <h1>What's New for any JavaScript app</h1>
      <p>
        Herald is a framework-agnostic npm package for update boards and changelogs.
        Zero-dependency core. Thin React, Vue, and Svelte wrappers.
      </p>

      <CodeBlock>{`npm install @techystuff/herald-core @techystuff/herald-react`}</CodeBlock>

      <div className="hero-actions">
        <Link to="/docs/getting-started" className="btn btn-primary">Get started</Link>
        <Link to="/examples" className="btn">Live examples</Link>
        <Link to="/docs/llms" className="btn">LLM summary</Link>
      </div>

      <div className="card-grid">
        <Link to="/docs/adapters" className="card">
          <h3>Adapters</h3>
          <p>GitHub releases, RSS, Atom, JSON — or build your own.</p>
        </Link>
        <Link to="/docs/seen-state" className="card">
          <h3>Seen state</h3>
          <p>localStorage, IndexedDB, Prisma, Drizzle, Supabase, Unstorage recipes.</p>
        </Link>
        <Link to="/docs/components" className="card">
          <h3>React, Vue, and Svelte</h3>
          <p>Drop-in widgets or a headless <span className="inline-code">useHerald()</span> API.</p>
        </Link>
        <Link to="/changelog" className="card">
          <h3>Changelog</h3>
          <p>This site dogfoods Herald for its own release notes.</p>
        </Link>
      </div>
    </div>
  )
}
