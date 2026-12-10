<script lang="ts">
  import type { Snippet } from 'svelte'
  import { useHerald } from './useHerald.js'
  import { useHeraldUi } from './ui.js'

  /**
   * Button that toggles the Herald panel.
   */
  let { children }: { children?: Snippet } = $props()
  const { unreadCount } = useHerald()
  const { open, setOpen } = useHeraldUi()
</script>

<button
  type="button"
  data-herald-trigger
  aria-expanded={$open}
  aria-label={`What's new — ${$unreadCount} unread`}
  onclick={() => setOpen(!$open)}
>
  {#if children}
    {@render children()}
  {:else}
    What's new
  {/if}
  {#if $unreadCount > 0}
    <span data-herald-badge>{$unreadCount}</span>
  {/if}
</button>
