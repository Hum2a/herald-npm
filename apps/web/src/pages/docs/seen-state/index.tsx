import { Link } from 'react-router-dom'
import { DocPage } from '../../../components/DocPage.js'

export default function SeenStateIndexPage() {
  return (
    <DocPage
      title="Seen state"
      description="Herald does not manage seen/unseen state for you. Pass a SeenAdapter to persist it in any backend."
    >
      <div className="card-grid">
        <Link to="/docs/seen-state/local-storage" className="card">
          <h3>localStorage</h3>
          <p>Built-in preset. Client-only apps.</p>
        </Link>
        <Link to="/docs/seen-state/indexed-db" className="card">
          <h3>IndexedDB</h3>
          <p>Built-in preset for larger seen-ID lists.</p>
        </Link>
        <Link to="/docs/seen-state/memory" className="card">
          <h3>memorySeen</h3>
          <p>In-memory preset for tests and demos.</p>
        </Link>
        <Link to="/docs/seen-state/nextjs-prisma" className="card">
          <h3>Next.js + Prisma</h3>
          <p>Postgres via Prisma ORM.</p>
        </Link>
        <Link to="/docs/seen-state/sveltekit-drizzle" className="card">
          <h3>SvelteKit + Drizzle</h3>
          <p>Postgres via Drizzle ORM.</p>
        </Link>
        <Link to="/docs/seen-state/supabase" className="card">
          <h3>Supabase</h3>
          <p>Row-level security on herald_seen table.</p>
        </Link>
        <Link to="/docs/seen-state/nuxt-nitro" className="card">
          <h3>Nuxt + Nitro</h3>
          <p>Unstorage key-value backend.</p>
        </Link>
      </div>
    </DocPage>
  )
}
