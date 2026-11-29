<script lang="ts">
  import { NAV_ITEMS } from '../lib/nav';

  let { path }: { path: string } = $props();
</script>

<nav class="md:hidden flex border-t border-line bg-surface shrink-0">
  {#each NAV_ITEMS as item (item.href)}
    {@const Icon = item.icon}
    <a
      href={'#' + item.href}
      class="flex-1 flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors
        {path === item.href ? 'text-accent' : 'text-ink-faint'}"
    >
      <Icon class="h-5 w-5" />
      {item.label}
    </a>
  {/each}
</nav>
