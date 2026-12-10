<script lang="ts">
  import { jsonAdapter, memorySeen } from '@techystuff/herald-core'
  import type { HeraldEntry } from '@techystuff/herald-core'
  import HeraldProvider from '../src/HeraldProvider.svelte'
  import HeraldWidget from '../src/HeraldWidget.svelte'

  const entries: HeraldEntry[] = [
    {
      id: 'entry-1',
      title: 'Feature A',
      body: 'Details',
      date: new Date('2024-03-01'),
      tags: ['feature'],
      image: 'https://example.com/a.png',
    },
  ]

  const config = {
    source: jsonAdapter({ entries }),
    seen: memorySeen(),
  }
</script>

<HeraldProvider {config}>
  <HeraldWidget variant="popover" />
</HeraldProvider>
