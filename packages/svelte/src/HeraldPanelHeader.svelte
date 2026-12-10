<script lang="ts">
  import { useHerald } from './useHerald.js'
  import { useHeraldUi } from './ui.js'

  const { setOpen } = useHeraldUi()
  const { markAllSeen } = useHerald()
</script>

<div data-herald-panel-header>
  <span>What's new</span>
  <button type="button" onclick={markAllSeen}>Mark all read</button>
  <button type="button" aria-label="Close" onclick={() => setOpen(false)}>✕</button>
</div>
