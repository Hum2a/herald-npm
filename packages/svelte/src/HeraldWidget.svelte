<script lang="ts">
  import type { Snippet } from 'svelte'
  import HeraldItem from './HeraldItem.svelte'
  import HeraldPanel from './HeraldPanel.svelte'
  import HeraldPanelHeader from './HeraldPanelHeader.svelte'
  import HeraldRoot from './HeraldRoot.svelte'
  import HeraldTrigger from './HeraldTrigger.svelte'
  import { useHerald } from './useHerald.js'
  import type { HeraldWidgetVariant } from './types.js'

  /**
   * Drop-in Herald widget. Place it inside `HeraldProvider`.
   */
  let {
    variant = 'popover',
    children,
  }: {
    variant?: HeraldWidgetVariant
    children?: Snippet
  } = $props()

  const { entries, unread, isLoading } = useHerald()

  let unreadIds = $derived(new Set($unread.map(entry => entry.id)))
</script>

<HeraldRoot {variant}>
  {#if children}
    <HeraldTrigger>{@render children()}</HeraldTrigger>
  {:else}
    <HeraldTrigger />
  {/if}
  <HeraldPanel>
    <HeraldPanelHeader />
    {#if $isLoading}
      <div data-herald-loading>Loading…</div>
    {/if}
    <ul data-herald-list>
      {#each $entries as entry (entry.id)}
        <HeraldItem {entry} unread={unreadIds.has(entry.id)} />
      {/each}
    </ul>
  </HeraldPanel>
</HeraldRoot>
