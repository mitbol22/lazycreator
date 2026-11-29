<script lang="ts">
  import { PLATFORM_META, platformName } from '../lib/platforms';

  let { id }: { id: string } = $props();
  const color = $derived(PLATFORM_META[id]?.color ?? '#8a8f98');
</script>

<span
  class="inline-flex items-center gap-1.5 rounded-md border border-line bg-raised px-2 py-0.5 text-xs text-ink-soft"
>
  <span class="h-1.5 w-1.5 rounded-full" style="background-color: {color}"></span>
  {platformName(id)}
</span>
