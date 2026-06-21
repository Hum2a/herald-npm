import { HeraldProvider, HeraldWidget } from '@herald/react'
import { jsonAdapter } from '@herald/core'

const source = jsonAdapter({
  entries: [
    {
      id: 'herald-launch',
      title: 'Herald is live 🎉',
      body: 'The docs site is running and dogfooding Herald for its own changelog.',
      date: new Date('2024-06-01'),
      tags: ['launch'],
    },
  ],
})

export default function App() {
  return (
    <HeraldProvider config={{ source }}>
      <main>
        <h1>Herald</h1>
        <p>Framework-agnostic What's New boards.</p>
        <HeraldWidget variant="popover" />
      </main>
    </HeraldProvider>
  )
}
