import { Link, Outlet, useLocation } from 'react-router-dom'
import { DOC_SECTIONS } from './nav.js'
import { REPO_URL, NPM_ORG_URL } from '../constants.js'

export function SiteLayout() {
  const { pathname } = useLocation()
  const isDocs = pathname.startsWith('/docs') || pathname.startsWith('/examples') || pathname === '/changelog'

  return (
    <>
      <header className="site-header">
        <Link to="/" className="site-logo">Herald</Link>
        <nav className="site-nav">
          <Link to="/docs/getting-started" className={pathname.startsWith('/docs') ? 'active' : ''}>Docs</Link>
          <Link to="/examples" className={pathname.startsWith('/examples') ? 'active' : ''}>Examples</Link>
          <Link to="/changelog" className={pathname === '/changelog' ? 'active' : ''}>Changelog</Link>
          <a href={NPM_ORG_URL} target="_blank" rel="noreferrer">npm</a>
          <a href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a>
        </nav>
      </header>

      {isDocs ? (
        <div className="layout">
          <aside className="sidebar">
            {DOC_SECTIONS.map(section => (
              <div key={section.title} className="sidebar-section">
                <span className="sidebar-label">{section.title}</span>
                {section.items.map(item => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={pathname === item.path ? 'active' : ''}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ))}
          </aside>
          <main className="content">
            <Outlet />
          </main>
        </div>
      ) : (
        <Outlet />
      )}
    </>
  )
}
