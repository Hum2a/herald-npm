<script lang="ts">
  import { herald } from '@techystuff/herald-core'
  import type { HeraldConfig } from '@techystuff/herald-core'
  import { onDestroy, onMount, setContext, untrack } from 'svelte'
  import type { Snippet } from 'svelte'
  import { HERALD_CONTEXT } from './context.js'
  import { createHeraldState } from './state.js'

  /**
   * Provides a Herald instance to child components.
   * The instance is created once from the config received on mount.
   * Children share one set of stores.
   */
  let { config, children }: { config: HeraldConfig, children?: Snippet } = $props()

  const instance = herald(untrack(() => config))
  const state = createHeraldState(() => instance)
  setContext(HERALD_CONTEXT, state)
  onMount(() => { void state.load() })
  onDestroy(() => instance.dispose())
</script>

{@render children?.()}
