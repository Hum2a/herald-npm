<script lang="ts">
  import { untrack, type Snippet } from 'svelte'
  import { createHeraldUi } from './ui.js'
  import type { HeraldWidgetVariant } from './types.js'

  /**
   * Root container for a custom Herald UI.
   * Sets `data-herald-widget` and `data-variant`.
   */
  let {
    variant = 'popover',
    children,
  }: {
    variant?: HeraldWidgetVariant
    children?: Snippet
  } = $props()

  createHeraldUi(untrack(() => variant))
</script>

<div data-herald-widget data-variant={variant}>
  {@render children?.()}
</div>
