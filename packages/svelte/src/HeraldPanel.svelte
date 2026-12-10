<script lang="ts">
  import type { Snippet } from 'svelte'
  import { useHeraldUi } from './ui.js'

  /**
   * Panel shell shown when the trigger is open.
   */
  let { children }: { children?: Snippet } = $props()
  const { open } = useHeraldUi()
</script>

{#if $open}
  <div data-herald-panel role="dialog" aria-label="What's new">
    {@render children?.()}
  </div>
{/if}
