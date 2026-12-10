export interface NavItem {
  label: string
  path: string
}

export interface NavSection {
  title: string
  items: NavItem[]
}

export const DOC_SECTIONS: NavSection[] = [
  {
    title: 'Start',
    items: [
      { label: 'Getting started', path: '/docs/getting-started' },
      { label: 'Components', path: '/docs/components' },
      { label: 'Vue', path: '/docs/vue' },
      { label: 'Svelte', path: '/docs/svelte' },
      { label: 'Styling', path: '/docs/styling' },
      { label: 'API reference', path: '/docs/api-reference' },
      { label: 'LLMs summary', path: '/docs/llms' },
    ],
  },
  {
    title: 'Adapters',
    items: [
      { label: 'Overview', path: '/docs/adapters' },
      { label: 'jsonAdapter', path: '/docs/adapters/json' },
      { label: 'githubReleases', path: '/docs/adapters/github-releases' },
      { label: 'rssAdapter', path: '/docs/adapters/rss' },
      { label: 'atomAdapter', path: '/docs/adapters/atom' },
      { label: 'Custom adapter', path: '/docs/adapters/custom' },
    ],
  },
  {
    title: 'Seen state',
    items: [
      { label: 'Overview', path: '/docs/seen-state' },
      { label: 'localStorage', path: '/docs/seen-state/local-storage' },
      { label: 'IndexedDB', path: '/docs/seen-state/indexed-db' },
      { label: 'memorySeen', path: '/docs/seen-state/memory' },
      { label: 'Next.js + Prisma', path: '/docs/seen-state/nextjs-prisma' },
      { label: 'SvelteKit + Drizzle', path: '/docs/seen-state/sveltekit-drizzle' },
      { label: 'Supabase', path: '/docs/seen-state/supabase' },
      { label: 'Nuxt + Nitro', path: '/docs/seen-state/nuxt-nitro' },
    ],
  },
  {
    title: 'More',
    items: [
      { label: 'Examples', path: '/examples' },
      { label: 'Changelog', path: '/changelog' },
    ],
  },
]
