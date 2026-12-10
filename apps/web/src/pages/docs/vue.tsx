import { DocPage } from '../../components/DocPage.js'
import { CodeBlock } from '../../components/CodeBlock.js'

export default function VuePage() {
  return (
    <DocPage title="Vue" description="Vue 3 components and a headless composable.">
      <h2>Install</h2>
      <CodeBlock>{`npm install @techystuff/herald-vue @techystuff/herald-core`}</CodeBlock>
      <p>Peer dependency: Vue 3.2 or newer.</p>

      <h2>Widget</h2>
      <CodeBlock>{`<script setup lang="ts">
import { HeraldProvider, HeraldWidget } from '@techystuff/herald-vue'
import { githubReleases, localStorageSeen } from '@techystuff/herald-core'

const config = {
  source: githubReleases({ repo: 'your-org/your-repo' }),
  seen: localStorageSeen(),
}
</script>

<template>
  <HeraldProvider :config="config">
    <HeraldWidget variant="popover" />
  </HeraldProvider>
</template>`}</CodeBlock>
      <p>
        <span className="inline-code">HeraldProvider</span> calls <span className="inline-code">herald(config)</span> once.
        Remount it to change the source. It calls <span className="inline-code">dispose()</span> when the component is unmounted.
      </p>

      <h2>useHerald</h2>
      <p>Returns Vue refs. Throw a clear error outside the provider.</p>
      <CodeBlock>{`const { entries, unreadCount, isLoading, markSeen, markAllSeen, refetch } = useHerald()`}</CodeBlock>

      <h2>Composition</h2>
      <p>
        <span className="inline-code">HeraldRoot</span>, <span className="inline-code">HeraldTrigger</span>,{' '}
        <span className="inline-code">HeraldPanel</span>, <span className="inline-code">HeraldItem</span>, and{' '}
        <span className="inline-code">useHeraldUi()</span> match the React primitives and the same{' '}
        <span className="inline-code">data-herald-*</span> attributes.
      </p>
    </DocPage>
  )
}
