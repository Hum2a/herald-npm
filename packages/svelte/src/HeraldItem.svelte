<script lang="ts">
  import type { HeraldEntry } from '@techystuff/herald-core'
  import { useHerald } from './useHerald.js'

  /**
   * Single update entry. Marks the entry seen on click.
   */
  let {
    entry,
    unread = false,
    onSelect,
  }: {
    entry: HeraldEntry
    unread?: boolean
    onSelect?: (id: string) => void
  } = $props()

  const { markSeen } = useHerald()

  function select() {
    markSeen(entry.id)
    onSelect?.(entry.id)
  }
</script>

<!-- The shared Herald contract renders each entry as a list item with a click handler. -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<li
  data-herald-item
  data-unread={unread ? 'true' : 'false'}
  onclick={select}
>
  {#if entry.image}
    <img data-herald-image src={entry.image} alt="" />
  {/if}
  {#if entry.version}
    <span data-herald-version>{entry.version}</span>
  {/if}
  <h3 data-herald-title>{entry.title}</h3>
  <p data-herald-date>{entry.date.toLocaleDateString()}</p>
  <div data-herald-body>{entry.body}</div>
  {#each entry.tags ?? [] as tag (tag)}
    <span data-herald-tag>{tag}</span>
  {/each}
</li>
