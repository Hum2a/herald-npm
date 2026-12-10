import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { SiteLayout } from './components/SiteLayout.js'
import LandingPage from './pages/Landing.js'
import GettingStartedPage from './pages/docs/getting-started.js'
import AdaptersIndexPage from './pages/docs/adapters/index.js'
import JsonAdapterPage from './pages/docs/adapters/json.js'
import GitHubReleasesAdapterPage from './pages/docs/adapters/github-releases.js'
import RssAdapterPage from './pages/docs/adapters/rss.js'
import AtomAdapterPage from './pages/docs/adapters/atom.js'
import CustomAdapterPage from './pages/docs/adapters/custom.js'
import SeenStateIndexPage from './pages/docs/seen-state/index.js'
import LocalStoragePage from './pages/docs/seen-state/local-storage.js'
import NextjsPrismaPage from './pages/docs/seen-state/nextjs-prisma.js'
import SveltekitDrizzlePage from './pages/docs/seen-state/sveltekit-drizzle.js'
import SupabasePage from './pages/docs/seen-state/supabase.js'
import IndexedDBPage from './pages/docs/seen-state/indexed-db.js'
import MemorySeenPage from './pages/docs/seen-state/memory.js'
import ComponentsPage from './pages/docs/components.js'
import VuePage from './pages/docs/vue.js'
import SveltePage from './pages/docs/svelte.js'
import StylingPage from './pages/docs/styling.js'
import ApiReferencePage from './pages/docs/api-reference.js'
import LlmsPage from './pages/docs/llms.js'
import ExamplesPage from './pages/examples/index.js'
import NuxtNitroPage from './pages/docs/seen-state/nuxt-nitro.js'
import ChangelogPage from './pages/changelog.js'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="docs/getting-started" element={<GettingStartedPage />} />
          <Route path="docs/adapters" element={<AdaptersIndexPage />} />
          <Route path="docs/adapters/json" element={<JsonAdapterPage />} />
          <Route path="docs/adapters/github-releases" element={<GitHubReleasesAdapterPage />} />
          <Route path="docs/adapters/rss" element={<RssAdapterPage />} />
          <Route path="docs/adapters/atom" element={<AtomAdapterPage />} />
          <Route path="docs/adapters/custom" element={<CustomAdapterPage />} />
          <Route path="docs/seen-state" element={<SeenStateIndexPage />} />
          <Route path="docs/seen-state/local-storage" element={<LocalStoragePage />} />
          <Route path="docs/seen-state/indexed-db" element={<IndexedDBPage />} />
          <Route path="docs/seen-state/memory" element={<MemorySeenPage />} />
          <Route path="docs/seen-state/nextjs-prisma" element={<NextjsPrismaPage />} />
          <Route path="docs/seen-state/sveltekit-drizzle" element={<SveltekitDrizzlePage />} />
          <Route path="docs/seen-state/supabase" element={<SupabasePage />} />
          <Route path="docs/seen-state/nuxt-nitro" element={<NuxtNitroPage />} />
          <Route path="docs/components" element={<ComponentsPage />} />
          <Route path="docs/vue" element={<VuePage />} />
          <Route path="docs/svelte" element={<SveltePage />} />
          <Route path="docs/styling" element={<StylingPage />} />
          <Route path="docs/api-reference" element={<ApiReferencePage />} />
          <Route path="docs/llms" element={<LlmsPage />} />
          <Route path="examples" element={<ExamplesPage />} />
          <Route path="changelog" element={<ChangelogPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
